import Link from "next/link";
import { legal, operations, site } from "@/lib/content";

type LegalDocument = typeof legal.kvkk | typeof legal.cookies;

export function LegalPage({ document }: { document: LegalDocument }) {
  const links = operations.privacy;
  return (
    <main className="relative min-h-screen bg-void px-6 py-10 text-ink md:py-16">
      <div className="mx-auto max-w-5xl">
        <nav aria-label={links.navLabel} className="flex flex-wrap items-center justify-between gap-5 border-b border-hairline pb-6 text-sm">
          <Link href="/" className="text-brand-turq underline underline-offset-4">← {legal.backLabel}</Link>
          <span className="font-mono tracking-[0.2em] text-muted">{site.navMark}</span>
        </nav>
        <header className="py-12 md:py-20">
          <p className="mb-5 font-mono text-xs uppercase tracking-[0.22em] text-brand-turq">{legal.eyebrow}</p>
          <h1 className="max-w-3xl font-display text-4xl leading-tight md:text-6xl">{document.title}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-muted">{document.intro}</p>
          <p className="mt-5 font-mono text-xs text-muted">{legal.dateLabel}</p>
        </header>
        <aside aria-labelledby="draft-title" className="mb-12 rounded-2xl border border-brand-turq/40 bg-brand-turq/5 p-6">
          <h2 id="draft-title" className="font-semibold text-brand-turq">{legal.draftTitle}</h2>
          <p className="mt-2 max-w-3xl text-sm leading-7 text-muted">{legal.draftNotice}</p>
        </aside>
        <div className="grid items-start gap-12 md:grid-cols-[210px_minmax(0,1fr)]">
          <nav aria-label={legal.contentsLabel} className="space-y-4 text-sm md:sticky md:top-8">
            <p className="font-mono text-xs uppercase tracking-widest text-muted">{legal.contentsLabel}</p>
            {document.sections.map(section => <a key={section.id} href={`#${section.id}`} className="block leading-6 text-muted underline-offset-4 hover:text-brand-turq hover:underline">{section.title}</a>)}
          </nav>
          <article className="min-w-0 space-y-12">
            {document.sections.map(section => (
              <section key={section.id} id={section.id} className="scroll-mt-8 border-t border-hairline pt-6">
                <h2 className="mb-5 font-display text-2xl leading-snug">{section.title}</h2>
                {section.paragraphs.map(paragraph => <p key={paragraph} className="mb-4 break-words leading-8 text-muted">{paragraph}</p>)}
              </section>
            ))}
          </article>
        </div>
        <footer className="mt-16 flex flex-wrap gap-x-8 gap-y-4 border-t border-hairline py-8 text-sm text-brand-turq">
          <Link href={links.kvkkHref} className="underline underline-offset-4">{links.kvkkLabel}</Link>
          <Link href={links.cookiesHref} className="underline underline-offset-4">{links.cookiesLabel}</Link>
        </footer>
      </div>
    </main>
  );
}
