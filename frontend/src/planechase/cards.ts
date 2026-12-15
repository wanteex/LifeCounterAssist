import data from './cards.json'

/** A plane or phenomenon of the Scryfall export (2026-12-15). */
export interface PlanarCard {
  id: string
  nameEn: string
  nameFr: string
  textEn: string
  textFr: string
  type: 'plane' | 'phenomenon'
  /** Type line as printed, e.g. "Plane — Dominaria". */
  subtype: string
}

const byId = new Map((data as PlanarCard[]).map((c) => [c.id, c]))

/** The card with this oracle id, if the app knows it. */
export function planarCard(id: string): PlanarCard | undefined {
  return byId.get(id)
}

const isFrench = (lang: string) => lang.startsWith('fr')

export const cardName = (card: PlanarCard, lang: string) => (isFrench(lang) ? card.nameFr : card.nameEn)
export const cardText = (card: PlanarCard, lang: string) => (isFrench(lang) ? card.textFr : card.textEn)

/** The lines of the card that trigger on chaos ("Whenever chaos ensues" / "À chaque fois que vous obtenez chaos"). */
export const chaosText = (card: PlanarCard, lang: string) =>
  cardText(card, lang)
    .split('\n')
    .filter((line) => /chaos/i.test(line))
    .join('\n')

/** Served image; Scryfall ships planar cards upright with the card turned sideways. */
export const cardImage = (id: string) => `/planechase/${id}.jpg`
