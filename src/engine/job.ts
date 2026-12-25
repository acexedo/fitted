export const types = ['Full time', 'Part time', 'Contract', 'Temporary', 'Internship', 'Volunteer'] as const
export type Type = (typeof types)[number] | ''
export type Place = 'remote' | 'hybrid' | 'office' | ''
export type Job = {
  id: string; title: string; company: string; link: string; source: string
  type: Type; place: Place; /** cities or states in the chosen country; empty for most remote jobs */ cities: string[]
  level: string[]; places: string[]; world: boolean; pay?: { min?: number; max?: number; cur: string; per: string }
  at: number; until: number; text: string
  /** when this post was first seen here, if that is earlier than the date on it */ first?: number
  /** how many copies of the same post were found */ copies?: number
}
/** Nothing older than this is shown. */
export const MONTH = 30 * 86400
