/* Countries by region, spelled the way the main feed spells them, and what people write when they say who may apply. */
const regions: Record<string, string> = {
  africa: 'Algeria,Angola,Benin,Botswana,Burkina Faso,Burundi,Cabo Verde,Cameroon,Central African Republic,Chad,Comoros,Congo,Djibouti,Egypt,Equatorial Guinea,Eritrea,Eswatini,Ethiopia,Gabon,Gambia,Ghana,Guinea,Guinea-Bissau,Kenya,Lesotho,Liberia,Libya,Madagascar,Malawi,Mali,Mauritania,Mauritius,Morocco,Mozambique,Namibia,Niger,Nigeria,Rwanda,Senegal,Seychelles,Sierra Leone,Somalia,South Africa,South Sudan,Sudan,Tanzania,Togo,Tunisia,Uganda,Zambia,Zimbabwe',
  europe: 'Albania,Andorra,Austria,Belarus,Belgium,Bosnia and Herzegovina,Bulgaria,Croatia,Cyprus,Czechia,Denmark,Estonia,Finland,France,Germany,Greece,Hungary,Iceland,Ireland,Italy,Kosovo,Latvia,Liechtenstein,Lithuania,Luxembourg,Malta,Moldova,Monaco,Montenegro,Netherlands,North Macedonia,Norway,Poland,Portugal,Romania,Serbia,Slovakia,Slovenia,Spain,Sweden,Switzerland,Turkey,Ukraine,United Kingdom',
  middleeast: 'Bahrain,Iraq,Israel,Jordan,Kuwait,Lebanon,Oman,Qatar,Saudi Arabia,United Arab Emirates,Yemen',
  asia: 'Afghanistan,Armenia,Azerbaijan,Bangladesh,Bhutan,Brunei Darussalam,Cambodia,China,Georgia,Hong Kong,India,Indonesia,Japan,Kazakhstan,Kyrgyzstan,Malaysia,Maldives,Mongolia,Myanmar,Nepal,Pakistan,Philippines,Singapore,South Korea,Sri Lanka,Taiwan,Tajikistan,Thailand,Timor-Leste,Uzbekistan,Vietnam',
  oceania: 'Australia,Fiji,New Zealand,Papua New Guinea,Samoa',
  northamerica: 'Canada,Mexico,United States',
  latam: 'Argentina,Bahamas,Barbados,Belize,Bolivia,Brazil,Chile,Colombia,Costa Rica,Dominican Republic,Ecuador,El Salvador,Guatemala,Guyana,Haiti,Honduras,Jamaica,Nicaragua,Panama,Paraguay,Peru,Trinidad and Tobago,Uruguay,Venezuela',
}
export const World = 'Worldwide'
const home = new Map<string, string>()
for (const [r, l] of Object.entries(regions)) for (const c of l.split(',')) home.set(c, r)
const named = [...home.keys()].sort()
/** Jobs open to everyone come first, then the two places this was made for, then everywhere else. */
export const countries = [World, 'Nigeria', 'Canada', ...named.filter((c) => c !== 'Nigeria' && c !== 'Canada')]

const also: Record<string, string> = { 'United States': 'usa?|u\\.s\\.a?\\.?|united states(?: of america)?|america', 'United Kingdom': 'uk|u\\.k\\.|great britain|england|scotland|wales', 'United Arab Emirates': 'uae|dubai', Czechia: 'czech republic', 'South Korea': 'korea', Turkey: 'türkiye' }
const inside: [RegExp, string[]][] = [
  [/\bemea\b/i, ['europe', 'middleeast', 'africa']], [/\bafrica\b(?!n)/i, ['africa']], [/\b(europe|eu|eea|european union)\b/i, ['europe']], [/\bmiddle east\b|\bmena\b/i, ['middleeast']], [/\b(apac|asia[- ]pacific)\b/i, ['asia', 'oceania']], [/\basia\b(?![- ]pacific)/i, ['asia']], [/\boceania\b/i, ['oceania']],
  [/\bnorth america\b/i, ['northamerica']], [/\b(latam|latin america|south america|central america)\b/i, ['latam']], [/\bamericas\b/i, ['northamerica', 'latam']],
]
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const rx = new Map([...home.keys()].map((c) => [c, new RegExp(`(?<![\\w-])(?:${esc(c.toLowerCase())}${also[c] ? `|${also[c]}` : ''})(?![\\w])`, 'i')]))
const plainUs = /(?<![\w.])us(?![\w])/
/** Does this text name this country? "us" in small letters is a word, not a place. */
export const says = (text: string, country: string) => { const t = text.replace(/south africa/gi, country === 'South Africa' ? '$&' : ' '); return !!rx.get(country)?.test(country === 'United States' ? t.replace(plainUs, ' ') : country === 'Niger' ? t.replace(/nigeria/gi, ' ') : country === 'Guinea' ? t.replace(/(equatorial|new) guinea|guinea-bissau/gi, ' ') : country === 'Sudan' ? t.replace(/south sudan/gi, ' ') : t) }
const provinces = /\b(ON|BC|QC|AB|MB|SK|NS|NB|NL|PE)\b|\b(Ontario|British Columbia|Qu[eé]bec|Alberta|Manitoba|Saskatchewan|Nova Scotia|New Brunswick)\b/
/** Any country or region named in the text. */
export const place = (text: string) => inside.some(([r]) => r.test(text)) || named.some((c) => says(text, c))
/** Who a line like "Europe, Africa" or "USA Only" is open to. */
export function covers(text: string, country: string): 'world' | 'yes' | 'no' | 'unsaid' {
  const t = text.trim()
  if (/\b(world ?wide|anywhere|global(ly)?|any ?where in the world|all countries)\b/i.test(t) && !/anywhere in (the )?(us|usa|united states|uk|eu|europe|canada|africa)/i.test(t)) return 'world'
  if (!t || /^(remote|remote only|fully remote)$/i.test(t)) return 'unsaid'
  if (country === World) return 'no'
  if (says(t, country) || (country === 'Canada' && provinces.test(t))) return 'yes'
  const mine = home.get(country)!
  return inside.some(([r, l]) => r.test(country === 'South Africa' ? t : t.replace(/south africa/gi, ' ')) && l.includes(mine)) ? 'yes' : 'no'
}
/** Drops everything from a place name that is not the place. */
export const isCountry = (x: string) => named.some((c) => c.toLowerCase() === x.toLowerCase()) || /^(u\.?s\.?a?\.?|u\.?k\.?|uae|emea|apac|latam|europe|africa|asia|eu|north america|americas)$/i.test(x)
