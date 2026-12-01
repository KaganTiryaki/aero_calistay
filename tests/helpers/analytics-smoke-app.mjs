// Isolated local app instance; every Supabase call goes to the PGlite fixture.
import {spawn} from 'node:child_process';
const args=process.argv.includes('--build')?['build']:['start','--hostname','127.0.0.1','--port','3048'];
const app=spawn(process.execPath,['node_modules/next/dist/bin/next',...args],{
 env:{...process.env,NEXT_PUBLIC_SUPABASE_URL:'http://127.0.0.1:3051',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'local-smoke-key',SUPABASE_SECRET_KEY:'local-smoke-service-key'},stdio:'inherit',windowsHide:true,
});
process.on('SIGINT',()=>app.kill());process.on('SIGTERM',()=>app.kill());
app.on('exit',code=>process.exit(code??0));
