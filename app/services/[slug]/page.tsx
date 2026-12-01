import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getRelatedArticles, getService, getServices, getZones } from '@/lib/content'
import { buildMetadata, jsonLdScript, serviceJsonLd } from '@/lib/seo'
import { enParagraphes } from '@/lib/text'
import { siteConfig } from '@/config/site.config'
import { Bloc1Page } from '@/components/sections/Bloc1Page'
import { bloc1Service } from '@/lib/bloc1'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Faq } from '@/components/ui/Faq'
import { CtaBanner } from '@/components/ui/CtaBanner'
import { AnimatedSection } from '@/components/ui/AnimatedSection'
import { ServiceIcon } from '@/components/ui/ServiceIcon'
import { ServiceQuickFacts } from '@/components/ui/ServiceQuickFacts'
import { ServiceBlock } from '@/components/ui/ServiceBlock'

// 100 % SSG : une page statique par prestation.
export const dynamicParams = false

export function generateStaticParams() {
  return getServices().map((s) => ({ slug: s.slug }))
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const s = getService(params.slug)
  if (!s) return {}
  return buildMetadata({
    title: s.metaTitle,
    description: s.metaDescription,
    path: `/services/${s.slug}`,
    ogImage: s.image,
  })
}

/**
 * Bande n° i (sur n) du corps : fonds alternés, 48 px au téléphone entre deux blocs (#R61). Comptés
 * depuis la fin : la dernière bande est blanche, la FAQ (crème) ne colle jamais une bande crème.
 */
function bande(i: number, n: number) {
  return `${(n - 1 - i) % 2 === 0 ? 'bg-white' : 'bg-sand-50'} py-12 lg:py-20`
}

export default function ServicePage({ params }: { params: { slug: string } }) {
  const service = getService(params.slug)
  if (!service) notFound()

  const related = getServices().filter((s) => service.relatedServices.includes(s.slug))
  const articles = getRelatedArticles(service.slug)
  const zones = getZones().slice(0, 6)
  // Bandes du corps après les blocs de texte : prix, puis liens (prestations, communes, articles).
  const apres = service.blocks.length + 1
  const nbBandes = service.blocks.length + 3

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(serviceJsonLd(service)) }}
      />

      <Bloc1Page page={bloc1Service(service)} />

      <Breadcrumbs
        sousBloc1
        items={[
          { name: 'Accueil', path: '/' },
          { name: 'Prestations', path: '/#prestations' },
          { name: service.navTitle, path: `/services/${service.slug}` },
        ]}
      />

      {/* Le texte d'ouverture de la prestation (auparavant dans l'en-tête sombre), puis l'essentiel. */}
      <section className={bande(0, nbBandes)}>
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          <div className="prose-content text-center lg:text-left">
            {enParagraphes(service.intro).map((p, i) => (
              <p key={i} className={i === 0 ? '!mt-0' : undefined}>
                {p}
              </p>
            ))}
          </div>
          <div className="mt-10">
            <ServiceQuickFacts bullets={service.bullets} />
          </div>
        </div>
      </section>

      {service.blocks.map((b, i) => (
        <div key={b.heading} className={bande(i + 1, nbBandes)}>
          <div className="prose-content mx-auto max-w-3xl px-6 lg:px-10 text-center lg:text-left [&_h2:first-child]:mt-0 [&_ol]:text-left">
            <ServiceBlock block={b} />
          </div>
        </div>
      ))}

      <section className={bande(apres, nbBandes)}>
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          <AnimatedSection>
            <div className="rounded-card border border-sand-200 bg-white p-6 text-center shadow-card lg:p-7 lg:text-left">
              <h2 className="text-xl">Ce que coûte cette intervention</h2>
              <p className="mt-3 leading-relaxed text-sand-600">
                Nous annonçons le prix au téléphone puis le confirmons sur place avant de
                commencer. Pour situer l&apos;ordre de grandeur avant d&apos;appeler, les
                fourchettes publiées sont reprises poste par poste, avec leur source et leur
                date, sur notre{' '}
                <Link
                  href="/tarifs"
                  className="font-medium text-brand-700 underline underline-offset-2 hover:text-brand-600"
                >
                  page des tarifs
                </Link>
                .
              </p>
            </div>
          </AnimatedSection>
        </div>
      </section>

      <section className={bande(apres + 1, nbBandes)}>
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          {related.length > 0 && (
            <AnimatedSection>
              <h2 className="text-center text-2xl lg:text-left">Prestations liées</h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link
                      href={`/services/${r.slug}`}
                      className="group flex items-center gap-3 rounded-card border border-sand-200 bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-400/40 hover:shadow-card"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[3px] bg-brand-600/10 text-brand-600">
                        <ServiceIcon icon={r.icon} className="h-5 w-5" />
                      </span>
                      <span className="font-medium text-ink-900 group-hover:text-brand-700">
                        {r.navTitle}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </AnimatedSection>
          )}

          <AnimatedSection className={related.length > 0 ? 'mt-14' : undefined}>
            <h2 className="text-center text-2xl lg:text-left">Cette prestation, près de chez vous</h2>
            <ul className="mt-5 flex flex-wrap justify-center gap-2 lg:justify-start">
              {zones.map((z) => (
                <li key={z.slug}>
                  <Link
                    href={`/zones/${z.slug}`}
                    className="inline-flex rounded-[3px] border border-sand-300 bg-white px-4 py-2 text-sm text-sand-700 transition-colors hover:border-brand-500 hover:text-brand-700"
                  >
                    {z.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/zones"
                  className="inline-flex rounded-[3px] border border-brand-600 bg-brand-600/5 px-4 py-2 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-600/10"
                >
                  Toutes les communes
                </Link>
              </li>
            </ul>
          </AnimatedSection>

          {articles.length > 0 && (
            <AnimatedSection className="mt-14 rounded-card border border-sand-200 bg-white p-8 text-center lg:text-left">
              <h2 className="text-2xl">À lire aussi</h2>
              <ul className="mt-4 space-y-2">
                {articles.map((a) => (
                  <li key={a.slug}>
                    <Link
                      href={`/conseils/${a.slug}`}
                      className="font-medium text-brand-600 underline underline-offset-2 hover:text-brand-500"
                    >
                      {a.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </AnimatedSection>
          )}
        </div>
      </section>

      <Faq items={service.faq} eyebrow={service.navTitle} compact />

      <CtaBanner
        compact
        title={`${service.navTitle} à ${siteConfig.city}\u00a0?`}
        subtitle="Trois questions, et nous rappelons avec le prix."
      />
    </>
  )
}
