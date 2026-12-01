'use client'

import { useEffect } from 'react'

/**
 * Pages zones, prestations et Tarifs (02/12/2026, repris de forage-puits-auvergne.fr) : la photo du
 * bloc 1 au téléphone part en version légère (vitesse mobile), puis passe à la version nette dès la
 * fin du chargement de la page. Le navigateur garde la photo affichée jusqu'à ce que la nette soit
 * prête : aucun clignement.
 */
export default function NetteteApresChargement() {
  useEffect(() => {
    const passer = () =>
      document.querySelectorAll<HTMLImageElement>('img[data-tailles-nettes]').forEach((img) => {
        img.sizes = img.dataset.taillesNettes ?? img.sizes
      })
    if (document.readyState === 'complete') {
      passer()
      return
    }
    window.addEventListener('load', passer, { once: true })
    return () => window.removeEventListener('load', passer)
  }, [])
  return null
}
