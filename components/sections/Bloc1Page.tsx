'use client'

import { useEffect, useLayoutEffect, useRef, type CSSProperties } from 'react'
import { LeadForm } from '@/components/ui/LeadForm'
import { NoteGoogle } from '@/components/ui/Atelier'
import NetteteApresChargement from '@/components/ui/NetteteApresChargement'
import { largeurEnEm } from '@/lib/largeur-titre'

/**
 * Bloc 1 des pages zones, prestations et Tarifs (kickoff du 30/11/2026, « le bloc 1 de l'accueil
 * partout, avec le formulaire de l'accueil en haut ») : la même grille et le même formulaire que
 * l'accueil (components/sections/HeroPlongee.tsx, inchangé), sur LA photo de la page en plein cadre
 * (public/bloc1, scripts/photos-bloc1.py), sans film au défilement ni bouton.
 *
 * Ordinateur : sur-titre, titre, phrase et note Google centrés en hauteur dans la colonne de gauche,
 * formulaire à droite, la photo au milieu. Téléphone et tablette : le tout centré dans l'écran 1
 * (#R70), formulaire sous la note. Titre en deux lignes insécables de 320 à 1 920 px : sa taille suit
 * la largeur réelle de sa ligne la plus longue (lib/largeur-titre.ts), 95 % de la colonne au plus.
 */
export interface Bloc1 {
  surtitre: string
  /** Le H1 de la page, en deux lignes insécables. */
  titre: [string, string]
  /** Une phrase déjà écrite sur la page, deux lignes au plus. */
  phrase: string
  /** `nom` = fichiers public/bloc1/{tel,ordi}/<nom>-<largeur>.webp. */
  photo: { nom: string; alt: string }
}

/** GIF transparent de 1 px : la source « rien à charger » de l'autre format d'écran. */
const RIEN = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
const ENCRE = '7 26 30'
const VOILE_TELEPHONE = `radial-gradient(ellipse 90% 40% at 50% 46%,rgb(${ENCRE}/0.4) 0%,rgb(${ENCRE}/0.16) 62%,rgb(${ENCRE}/0) 100%),linear-gradient(180deg,rgb(${ENCRE}/0.62) 0%,rgb(${ENCRE}/0.46) 40%,rgb(${ENCRE}/0.22) 70%,rgb(${ENCRE}/0.42) 100%)`
const VOILE_ORDI = `linear-gradient(90deg,rgb(${ENCRE}/0.7) 0%,rgb(${ENCRE}/0.64) 20%,rgb(${ENCRE}/0.44) 33%,rgb(${ENCRE}/0.16) 44%,rgb(${ENCRE}/0.06) 54%,rgb(${ENCRE}/0.2) 63%,rgb(${ENCRE}/0.5) 73%,rgb(${ENCRE}/0.62) 100%)`
/** Même grille que l'accueil : texte en colonne 1, formulaire en colonne 3. */
const GRILLE =
  'lg:mx-auto lg:grid lg:w-full lg:max-w-7xl lg:grid-cols-[minmax(0,27rem)_minmax(0,1fr)_21rem] lg:items-stretch lg:gap-6 lg:px-10 xl:grid-cols-[minmax(0,29rem)_minmax(0,1fr)_22rem]'
const CSS = `.b1{--haut:68px;padding-top:var(--haut)}
.b1-ecran{min-height:max(calc(100svh - var(--haut)),560px)}
@media (min-width:1024px){.b1-ecran{min-height:max(calc(100vh - var(--haut)),640px)}}`
/* Téléphone : la bande (rapport 1,12) couvre la hauteur de l'écran 1, soit ~870 px d'écran sur un
   390 x 844 : la version légère (1 200 px) d'abord, la nette (2 700 px) après le chargement.
   Ordinateur : la photo entière couvre la largeur, ou la hauteur sur un écran étroit. */
const TAILLES_TEL_LEGER = '400px'
const TAILLES_TEL_NET = 'calc((100vh - 68px) * 1.12)'
const TAILLES_ORDI = '(min-aspect-ratio: 137/100) 100vw, calc((100vh - 68px) * 1.37)'
const PRIORITE = { fetchpriority: 'high' } as Record<string, string>

const effetAvantPeinture = typeof window !== 'undefined' ? useLayoutEffect : useEffect

export function Bloc1Page({ page }: { page: Bloc1 }) {
  const sectionRef = useRef<HTMLElement>(null)

  // L'en-tête est fixe : le bloc 1 commence sous lui, à la hauteur mesurée.
  effetAvantPeinture(() => {
    const section = sectionRef.current
    const entete = document.querySelector('header')
    if (!section || !entete) return
    const poser = () => section.style.setProperty('--haut', `${entete.offsetHeight}px`)
    poser()
    const ro = new ResizeObserver(poser)
    ro.observe(entete)
    return () => ro.disconnect()
  }, [])

  const tailleTitre = `${Math.floor(950 / Math.max(...page.titre.map(largeurEnEm))) / 10}cqi`
  const { nom, alt } = page.photo
  const imageClasse = 'pointer-events-none absolute inset-0 h-full w-full select-none object-cover'

  return (
    <section ref={sectionRef} aria-labelledby="titre-page" className="b1 relative isolate overflow-hidden bg-ink-950">
      <style>{CSS}</style>
      <NetteteApresChargement />
      <div className="absolute inset-0 -z-10">
        <picture>
          <source media="(min-width: 1024px)" srcSet={RIEN} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/bloc1/tel/${nom}-1200.webp`}
            srcSet={`/bloc1/tel/${nom}-1200.webp 1200w, /bloc1/tel/${nom}-2700.webp 2700w`}
            sizes={TAILLES_TEL_LEGER}
            data-tailles-nettes={TAILLES_TEL_NET}
            width={2700}
            height={2410}
            alt={alt}
            {...PRIORITE}
            className={`${imageClasse} lg:hidden`}
          />
        </picture>
        <picture>
          <source media="(max-width: 1023px)" srcSet={RIEN} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/bloc1/ordi/${nom}-1600.webp`}
            srcSet={`/bloc1/ordi/${nom}-1600.webp 1600w, /bloc1/ordi/${nom}-2880.webp 2880w`}
            sizes={TAILLES_ORDI}
            width={2880}
            height={2102}
            alt={alt}
            {...PRIORITE}
            className={`${imageClasse} hidden lg:block`}
          />
        </picture>
        <div aria-hidden="true" className="absolute inset-0 lg:hidden" style={{ backgroundImage: VOILE_TELEPHONE }} />
        <div aria-hidden="true" className="absolute inset-0 hidden lg:block" style={{ backgroundImage: VOILE_ORDI }} />
      </div>

      <div className={`b1-ecran relative flex w-full flex-col lg:py-10 ${GRILLE}`}>
        <div className="relative mx-auto my-auto w-full max-w-xl px-5 py-6 text-center sm:px-8 lg:col-start-1 lg:row-start-1 lg:my-0 lg:flex lg:max-w-none lg:flex-col lg:justify-center lg:px-0 lg:py-0 lg:text-left">
          <div className="[container-type:inline-size]">
            <p className="hidden items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-300 [text-shadow:0_1px_8px_rgb(0_0_0/0.6)] lg:flex">
              <span className="h-px w-8 shrink-0 bg-brand-300/70" aria-hidden="true" />
              {page.surtitre}
            </p>
            <h1
              id="titre-page"
              style={{ '--taille-titre': tailleTitre } as CSSProperties}
              className="whitespace-nowrap font-display text-[length:min(var(--taille-titre),3.3rem)] font-medium leading-[1.06] tracking-tight text-white [text-shadow:0_1px_14px_rgb(0_0_0/0.45)] lg:mt-4 lg:text-[length:min(var(--taille-titre),2.75rem)] xl:text-[length:min(var(--taille-titre),3.15rem)]"
            >
              <span className="block">{page.titre[0].replace(/ /g, ' ')}</span>{' '}
              <span className="block text-brand-300">{page.titre[1].replace(/ /g, ' ')}</span>
            </h1>
          </div>
          <p className="mx-auto mt-3 max-w-[22rem] text-[15.5px] leading-snug text-white/90 [text-shadow:0_1px_3px_rgb(0_0_0/0.5),0_0_16px_rgb(0_0_0/0.4)] [text-wrap:balance] max-[359px]:text-[14px] sm:max-w-[26rem] sm:text-base lg:mx-0 lg:mt-5 lg:max-w-[27rem] lg:text-[18px]">
            {page.phrase}
          </p>
          <NoteGoogle className="mt-3 lg:mt-5" />
          <div className="mx-auto mt-5 max-w-md lg:hidden">
            <LeadForm ecran1 idPrefix="m-" />
          </div>
        </div>
        <div className="relative z-10 hidden w-full lg:col-start-3 lg:row-start-1 lg:flex lg:flex-col lg:justify-center">
          <LeadForm ecran1 idPrefix="d-" />
        </div>
      </div>
    </section>
  )
}

export default Bloc1Page
