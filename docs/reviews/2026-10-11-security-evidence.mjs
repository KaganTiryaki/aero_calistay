// Local audit evidence only. No external connection, real account or production mutation.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';

const db = await PGlite.create({ extensions: { pgcrypto } });
const evidence = {};
try {
  await db.exec(`
    create schema auth; create schema extensions; create schema storage;
    create role anon; create role authenticated; create role service_role bypassrls;
    create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);
    create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
    create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text,name text,owner_id text,metadata jsonb);
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
  `);
  const migrations = new URL('../../supabase/migrations/', import.meta.url);
  const files = readdirSync(migrations).filter(file => file.endsWith('.sql')).sort();
  for (const file of files) await db.exec(readFileSync(new URL(file, migrations), 'utf8'));
  evidence.migrationsApplied = files.length;

  const event = (await db.query('select id from events limit 1')).rows[0].id;
  const otherEvent = (await db.query("insert into events(name) values('Audit event B') returning id")).rows[0].id;
  const admin = randomUUID(), participant = randomUUID(), outsider = randomUUID();
  await db.query("insert into auth.users values($1,'audit-admin@example.invalid',now()),($2,'audit-participant@example.invalid',now()),($3,'audit-outsider@example.invalid',now())", [admin, participant, outsider]);
  await db.query("insert into staff_members(user_id,event_id,role) values($1,$2,'admin')", [admin, event]);
  await db.query("update events set participant_rollout_enabled=true,participant_acceptance_enabled=true,participant_payment_mutations_enabled=true,payment_iban='TR00000000000000000000000000',payment_amount_minor=100000,participant_portal_url='https://example.invalid/katilimci' where id=$1", [event]);
  const ownApp = (await db.query("insert into applications(event_id,first_name,last_name,email,status) values($1,'Audit','Own','audit-participant@example.invalid','accepted_pending_payment') returning id", [event])).rows[0].id;
  const otherApp = (await db.query("insert into applications(event_id,first_name,last_name,email) values($1,'Audit','Other','other@example.invalid') returning id", [otherEvent])).rows[0].id;
  await db.query('insert into participant_memberships(user_id,application_id) values($1,$2)', [participant, ownApp]);
  async function as(user, role = 'authenticated') {
    await db.exec('reset role');
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [user]);
    await db.exec(`set role ${role}`);
  }

  await as(admin);
  const leaked = (await db.query('select id from applications where id=$1', [otherApp])).rows;
  assert.equal(leaked.length, 1);
  evidence.crossEventRead = { adminOnlyInEventA: true, eventBApplicationReadable: leaked.length === 1 };
  await as(outsider);
  assert.equal((await db.query('select id from applications')).rows.length, 0);
  evidence.negativeControls = { ordinaryNonMemberCannotReadApplications: true };

  await db.exec('reset role; set role service_role');
  const device = randomUUID(), anotherDevice = randomUUID();
  for (let count = 0; count < 5; count++) await db.query("select * from record_admin_login_failure('192.0.2.10',$1,now())", [device]);
  const original = (await db.query("select * from check_admin_login_rate_limit('192.0.2.10',$1,now())", [device])).rows[0];
  const changed = (await db.query("select * from check_admin_login_rate_limit('192.0.2.10',$1,now())", [anotherDevice])).rows[0];
  assert.equal(original.allowed, false); assert.equal(changed.allowed, true);
  evidence.adminDeviceReset = { originalDeviceAllowed: original.allowed, newDeviceSameIpAllowed: changed.allowed, waitSeconds: original.wait_seconds };

  const ipHash = 'a'.repeat(64);
  let allowedBeforeResults = 0;
  // Models a burst whose credential checks complete after their limit checks.
  for (let count = 0; count < 25; count++) {
    const decision = (await db.query("select * from check_participant_auth_attempt($1,'login')", [ipHash])).rows[0];
    if (decision.allowed) allowedBeforeResults++;
  }
  for (let count = 0; count < 25; count++) await db.query("select record_participant_auth_attempt($1,'login',false)", [ipHash]);
  const afterFailures = (await db.query("select * from check_participant_auth_attempt($1,'login')", [ipHash])).rows[0];
  assert.equal(allowedBeforeResults, 25); assert.equal(afterFailures.allowed, false);
  await db.query("select record_participant_auth_attempt($1,'login',true)", [ipHash]);
  const afterSuccess = (await db.query("select * from check_participant_auth_attempt($1,'login')", [ipHash])).rows[0];
  assert.equal(afterSuccess.allowed, true);
  evidence.nonAtomicParticipantLimit = { checksAllowedBeforeFailureResults: allowedBeforeResults, allowedAfterFailures: afterFailures.allowed, allowedAfterAnySuccessAtSameIp: afterSuccess.allowed };

  await as(participant);
  for (let count = 0; count < 25; count++) await db.query("select begin_payment_submission($1,'image/png',5242880)", [ownApp]);
  const submissions = (await db.query('select count(*)::integer as total,count(*) filter(where status=\'superseded\')::integer as superseded from payment_submissions where application_id=$1', [ownApp])).rows[0];
  assert.equal(submissions.total, 25); assert.equal(submissions.superseded, 24);
  evidence.unlimitedReceiptStarts = { ...submissions, configuredMaxBytesPerObject: 5242880 };
  assert.equal((await db.query('select id from applications where id=$1', [otherApp])).rows.length, 0);
  evidence.negativeControls.participantCannotReadOtherApplication = true;
  await assert.rejects(db.query('select finalize_payment_submission($1,$2,$3)', [randomUUID(), participant, 'b'.repeat(64)]), /permission denied/);
  evidence.negativeControls.participantCannotCallServiceOnlyFinalize = true;

  const unsafeBytes = new TextEncoder().encode('%PDF-this is not a PDF');
  const { validateReceipt } = await import('../../lib/participant/receipt.ts');
  assert.equal(validateReceipt(unsafeBytes, 'application/pdf'), true);
  evidence.receiptSignatureOnly = { invalidPdfAcceptedBySignatureValidator: true, webExecutionNotDemonstrated: true };
  console.log(JSON.stringify(evidence, null, 2));
} finally {
  await db.close();
}
