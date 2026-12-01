import type { Bloc1 } from '@/components/sections/Bloc1Page'
import type { Service, Zone } from '@/lib/content'
import { siteConfig } from '@/config/site.config'
import { largeurEnEm } from '@/lib/largeur-titre'

/**
 * Réglages du bloc 1 des pages zones, prestations et Tarifs (kickoff du 30/11/2026) : le H1 de la
 * page en deux lignes, une phrase déjà écrite sur la page, SA photo (public/bloc1).
 */

/** Ligne la plus longue au-delà de laquelle le titre devient trop petit à 320 px (~22 px). */
const LARGEUR_MAX_EM = 12.5

/** Coupe le titre en deux lignes, au mot qui équilibre le mieux les deux largeurs réelles. */
export function couperTitre(titre: string): [string, string] {
  const mots = titre.split(' ')
  let meilleur: [string, string] = [titre, '']
  let pire = Infinity
  for (let i = 1; i < mots.length; i++) {
    const coupe: [string, string] = [mots.slice(0, i).join(' '), mots.slice(i).join(' ')]
    const l = Math.max(...coupe.map(largeurEnEm))
    if (l < pire) {
      pire = l
      meilleur = coupe
    }
  }
  return meilleur
}

/**
 * Titres trop longs pour deux lignes lisibles à 320 px (ligne la plus longue au-delà de 12,5 em) :
 * raccourcis sans réécrire, « Metz » passe au sur-titre (H1 d'origine : 14,7 et 16,1 em).
 */
const TITRES_RACCOURCIS: Record<string, [string, string]> = {
  'debouchage-colonne-immeuble-copropriete': ['Débouchage de colonne', "d'immeuble et copropriété"],
  tarifs: ["Le prix d'une intervention", 'à Metz, poste par poste'],
}

function titreDeuxLignes(cle: string, h1: string): [string, string] {
  const titre = TITRES_RACCOURCIS[cle] ?? couperTitre(h1)
  if (Math.max(...titre.map(largeurEnEm)) > LARGEUR_MAX_EM) {
    throw new Error(`Bloc 1 de « ${cle} » : titre trop long pour deux lignes (${titre.join(' / ')})`)
  }
  return titre
}

const SURTITRE = `SOS canalisation bouchée à ${siteConfig.city}`

export function bloc1Zone(zone: Zone): Bloc1 {
  const r = zone.reperes
  return {
    // Sur-titre d'origine de la page (main), gardé mot pour mot.
    surtitre: `${zone.name} · ${zone.postalCode}`,
    titre: titreDeuxLignes(zone.slug, zone.h1),
    // Le repère sourcé de la commune (geo.api.gouv.fr), déjà affiché plus bas sur la page.
    phrase: r ? `${zone.name}, ${r.epci} : ${r.population} sur ${r.surface}.` : zone.intro.split('. ')[0] + '.',
    photo: { nom: zone.slug, alt: `${siteConfig.trade} à ${zone.name}` },
  }
}

export function bloc1Service(service: Service): Bloc1 {
  return {
    surtitre: SURTITRE,
    titre: titreDeuxLignes(service.slug, service.h1),
    // La phrase de la carte de la prestation (accueil), courte : deux lignes à 320 px.
    phrase: service.carte ?? service.intro.split('. ')[0] + '.',
    // Nom = celui du tirage (photo refaite = -v2, nouveau nom de fichier, sinon le cache sert l'ancienne).
    photo: { nom: service.image ? service.image.split('/').pop()!.replace(/\.jpg$/, '') : service.slug, alt: service.h1 },
  }
}

export function bloc1Tarifs(chiffre: { valeur: string; libelle: string }): Bloc1 {
  return {
    // Sur-titre d'origine de la page (main), gardé mot pour mot.
    surtitre: `Tarifs ${siteConfig.tradeShort.toLowerCase()} · ${siteConfig.city}`,
    titre: titreDeuxLignes('tarifs', ''),
    phrase: `${chiffre.libelle} : ${chiffre.valeur}.`,
    photo: { nom: 'tarifs', alt: "Siphon chromé démonté au-dessus d'un seau, bouchon de dépôts gris" },
  }
}
