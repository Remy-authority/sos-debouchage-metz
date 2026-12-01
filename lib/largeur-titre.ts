/**
 * Largeur des signes du titre du bloc 1 (Fraunces, graisse 500), en em, mesurée dans Chromium sur
 * le site en ligne le 02/12/2026, à 32 et 50 px (la plus large des deux : Fraunces élargit ses
 * lettres quand elles rapetissent). Contrôle : « Débouchage de canalisation » à 50 px, 12,118 em
 * calculés contre 12,107 em rendus. Sert à donner à chaque titre de page intérieure la plus grande
 * taille qui tient sur deux lignes (#R70), modèle forage-puits-auvergne.fr.
 */
const LARGEURS: Record<string, number> = {"0": 0.656, "1": 0.449, "2": 0.6, "3": 0.547, "4": 0.606, "5": 0.571, "6": 0.601, "7": 0.512, "8": 0.592, "9": 0.604, "a": 0.541, "b": 0.59, "c": 0.505, "d": 0.602, "e": 0.517, "f": 0.369, "g": 0.559, "h": 0.616, "i": 0.301, "j": 0.301, "k": 0.594, "l": 0.318, "m": 0.928, "n": 0.616, "o": 0.58, "p": 0.606, "q": 0.591, "r": 0.456, "s": 0.468, "t": 0.368, "u": 0.607, "v": 0.543, "w": 0.808, "x": 0.531, "y": 0.551, "z": 0.475, "A": 0.713, "B": 0.687, "C": 0.693, "D": 0.782, "E": 0.646, "F": 0.597, "G": 0.754, "H": 0.83, "I": 0.388, "J": 0.479, "K": 0.767, "L": 0.616, "M": 0.902, "N": 0.765, "O": 0.789, "P": 0.674, "Q": 0.79, "R": 0.725, "S": 0.595, "T": 0.679, "U": 0.738, "V": 0.699, "W": 1.032, "X": 0.719, "Y": 0.678, "Z": 0.632, "à": 0.541, "â": 0.541, "ä": 0.541, "ç": 0.505, "é": 0.517, "è": 0.517, "ê": 0.517, "ë": 0.517, "î": 0.3, "ï": 0.3, "ô": 0.58, "ö": 0.58, "ù": 0.607, "û": 0.607, "ü": 0.607, "À": 0.713, "Â": 0.713, "É": 0.646, "È": 0.646, "Ê": 0.646, "Î": 0.388, "Ô": 0.789, "Û": 0.738, " ": 0.215, " ": 0.215, "’": 0.215, "'": 0.165, "-": 0.396, ",": 0.259, ".": 0.25, ":": 0.253, ";": 0.264, "!": 0.306, "?": 0.511, "(": 0.35, ")": 0.35, "«": 0.563, "»": 0.563, "&": 0.96, "/": 0.478}

/** Approche des titres (tracking-tight, -0,025 em), retirée à chaque signe. */
const APPROCHE = -0.025

/** Largeur d'une ligne en em ; un signe absent de la table compte large (0,8 em). */
export function largeurEnEm(ligne: string): number {
  return Array.from(ligne).reduce((total, signe) => total + (LARGEURS[signe] ?? 0.8) + APPROCHE, 0)
}
