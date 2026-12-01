import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Building2, Euro, Ruler, Users } from 'lucide-react'
import { getServices, getZone, getZones } from '@/lib/content'
import { buildMetadata, jsonLdScript, zoneJsonLd } from '@/lib/seo'
import { enParagraphes } from '@/lib/text'
import { Bloc1Page } from '@/components/sections/Bloc1Page'
import { Services } from '@/components/sections/Services'
import { bloc1Zone } from '@/lib/bloc1'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Faq } from '@/components/ui/Faq'
import { CtaBanner } from '@/components/ui/CtaBanner'
import { AnimatedSection } from '@/components/ui/AnimatedSection'
import { ServiceBlock } from '@/components/ui/ServiceBlock'
import { ServiceIcon } from '@/components/ui/ServiceIcon'
import { SourceNote } from '@/components/ui/SourceNote'

export const dynamicParams = false

export function generateStaticParams() {
  return getZones().map((z) => ({ slug: z.slug }))
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const z = getZone(params.slug)
  if (!z) return {}
  return buildMetadata({
    title: z.metaTitle,
    description: z.metaDescription,
    path: `/zones/${z.slug}`,
  })
}

/**
 * Bande n° i (sur n) du corps : fonds alternés, 48 px au téléphone entre deux blocs (#R61). Comptés
 * depuis la fin : la dernière bande est blanche, la FAQ (crème) ne colle jamais une bande crème.
 */
function bande(i: number, n: number) {
  return `${(n - 1 - i) % 2 === 0 ? 'bg-white' : 'bg-sand-50'} py-12 lg:py-20`
}

export default function ZonePage({ params }: { params: { slug: string } }) {
  const zone = getZone(params.slug)
  if (!zone) notFound()

  const zones = getZones()
  const services = getServices()

  // Maillage : les prestations les plus probables sur une commune résidentielle.
  const mainServices = services
    .filter((s) =>
      [
        'urgence-debouchage-canalisation',
        'debouchage-wc-toilettes-bouchees',
        'debouchage-evier-lavabo-douche',
        'debouchage-canalisation-enterree-regard',
      ].includes(s.slug),
    )
    .slice(0, 4)

  // Bandes du corps après les blocs de texte : prestations, prix, communes voisines.
  const apres = zone.blocks.length + 1
  const nbBandes = zone.blocks.length + (zone.neighbours.length > 0 ? 4 : 3)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(zoneJsonLd(zone)) }}
      />

      <Bloc1Page page={bloc1Zone(zone)} />

      <Breadcrumbs
        sousBloc1
        items={[
          { name: 'Accueil', path: '/' },
          { name: "Zones d'intervention", path: '/zones' },
          { name: zone.name, path: `/zones/${zone.slug}` },
        ]}
      />

      <Services services={services} compact />

      {/* Le texte d'ouverture de la commune (auparavant dans l'en-tête), puis ses repères locaux :
          chiffres relevés à l'API Géo (INSEE, La Poste), source et date citées sous le bloc. */}
      <section className={bande(0, nbBandes)}>
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          <div className="prose-content text-center lg:text-left">
            {enParagraphes(zone.intro).map((p, i) => (
              <p key={i} className={i === 0 ? '!mt-0' : undefined}>
                {p}
              </p>
            ))}
          </div>
          {zone.reperes && (
            <AnimatedSection className="mt-10">
              <div className="rounded-panel border border-sand-200 bg-white p-6 shadow-card lg:p-8">
                <h2 className="text-center text-xl text-ink-900 lg:text-left">
                  {zone.name} en quelques repères
                </h2>
                <dl className="mt-5 grid gap-4 sm:grid-cols-3">
                  {[
                    { Icon: Users, dt: 'Population', dd: zone.reperes.population },
                    { Icon: Ruler, dt: 'Superficie', dd: zone.reperes.surface },
                    { Icon: Building2, dt: 'Intercommunalité', dd: zone.reperes.epci },
                  ].map(({ Icon, dt, dd }) => (
                    <div
                      key={dt}
                      className="rounded-card border border-sand-200 bg-sand-50 px-4 py-5 text-center"
                    >
                      <Icon size={18} className="mx-auto text-brand-600" aria-hidden="true" />
                      <dt className="mt-2 text-xs uppercase tracking-[0.14em] text-sand-500">{dt}</dt>
                      <dd className="mt-1.5 font-medium text-ink-900">{dd}</dd>
                    </div>
                  ))}
                </dl>
                {enParagraphes(`${zone.reperes.bati} ${zone.reperes.reseau}`).map((p, i) => (
                  <p key={i} className="mt-5 text-center leading-relaxed text-sand-600 lg:text-left">
                    {p}
                  </p>
                ))}
                {zone.sources && zone.sources.length > 0 && (
                  <SourceNote items={zone.sources} className="mt-4 text-center lg:text-left" />
                )}
              </div>
            </AnimatedSection>
          )}

        </div>
      </section>

      {zone.blocks.map((b, i) => (
        <div key={b.heading} className={bande(i + 1, nbBandes)}>
          <div className="prose-content mx-auto max-w-3xl px-6 lg:px-10 text-center lg:text-left [&_h2:first-child]:mt-0 [&_ol]:text-left">
            <ServiceBlock block={b} />
          </div>
        </div>
      ))}

      <section className={bande(apres, nbBandes)}>
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          <AnimatedSection>
            <h2 className="text-center text-2xl lg:text-left">Nos prestations à {zone.name}</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {mainServices.map((s) => (
                <li key={s.slug}>
                  <Link
                    href={`/services/${s.slug}`}
                    className="group flex items-center gap-3 rounded-card border border-sand-200 bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-400/40 hover:shadow-card"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[3px] bg-brand-600/10 text-brand-600">
                      <ServiceIcon icon={s.icon} className="h-5 w-5" />
                    </span>
                    <span className="font-medium text-ink-900 group-hover:text-brand-700">
                      {s.navTitle}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </AnimatedSection>
        </div>
      </section>

      <section className={bande(apres + 1, nbBandes)}>
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          <AnimatedSection>
            <div className="rounded-panel border border-brand-600/20 bg-brand-600/5 p-6 text-center lg:p-8 lg:text-left">
              <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-[3px] bg-brand-600 text-white lg:mx-0">
                <Euro size={20} />
              </span>
              <h2 className="mt-5 text-2xl">Combien coûte un débouchage à {zone.name} ?</h2>
              <p className="mt-3 leading-relaxed text-sand-700">
                Le prix dépend de la prestation, pas de la commune. Un WC débouché au furet ne
                coûte pas autant qu&apos;un hydrocurage de conduite enterrée ou qu&apos;une
                inspection caméra. Les fourchettes publiées, poste par poste et sourcées, sont
                sur une page dédiée.
              </p>
              <Link
                href="/tarifs"
                className="mt-5 inline-flex items-center gap-2 rounded-[3px] bg-ink-950 px-5 py-2.5 text-sm font-medium text-sand-50 transition-colors hover:bg-brand-700"
              >
                Voir les tarifs poste par poste
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </AnimatedSection>

        </div>
      </section>

      {zone.neighbours.length > 0 && (
        <section className={bande(apres + 2, nbBandes)}>
          <div className="mx-auto max-w-3xl px-6 lg:px-10">
            <AnimatedSection>
              <h2 className="text-center text-2xl lg:text-left">Communes limitrophes desservies</h2>
              <ul className="mt-5 flex flex-wrap justify-center gap-2 lg:justify-start">
                {zone.neighbours.map((n) => {
                  const match = zones.find((z) => z.name === n)
                  return (
                    <li key={n}>
                      {match ? (
                        <Link
                          href={`/zones/${match.slug}`}
                          className="inline-flex rounded-[3px] border border-sand-300 bg-white px-4 py-2 text-sm text-sand-700 transition-colors hover:border-brand-500 hover:text-brand-700"
                        >
                          {n}
                        </Link>
                      ) : (
                        <span className="inline-flex rounded-[3px] border border-sand-200 bg-sand-100 px-4 py-2 text-sm text-sand-600">
                          {n}
                        </span>
                      )}
                    </li>
                  )
                })}
              </ul>
            </AnimatedSection>
          </div>
        </section>
      )}

      <Faq items={zone.faq} eyebrow={zone.name} compact />

      <CtaBanner
        compact
        title={`Canalisation bouchée à ${zone.name}\u00a0?`}
        subtitle={`Nous intervenons à ${zone.name}. Trois questions, et nous rappelons avec le prix.`}
      />
    </>
  )
}
