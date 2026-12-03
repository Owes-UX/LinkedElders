// Almanac and activity content (invented demo data, EN + IT).
// BACKEND: this will come from WordPress via RSS / REST API.

const SAINTS = {
  '12-1': { en: 'Saint Eligius', it: 'Sant’Eligio' },
  '12-2': { en: 'Saint Bibiana', it: 'Santa Bibiana' },
  '12-3': { en: 'Saint Francis Xavier', it: 'San Francesco Saverio' },
  '12-4': { en: 'Saint Barbara', it: 'Santa Barbara' },
  '12-6': { en: 'Saint Nicholas', it: 'San Nicola' },
  '12-13': { en: 'Saint Lucy', it: 'Santa Lucia' },
}

const PROVERBS = [
  { en: 'Well begun is half done.', it: 'Chi ben comincia è a metà dell’opera.' },
  { en: 'Whoever finds a friend finds a treasure.', it: 'Chi trova un amico trova un tesoro.' },
  { en: 'Slowly, slowly, you go far.', it: 'Piano piano si va lontano.' },
  { en: 'The morning has gold in its mouth.', it: 'Il mattino ha l’oro in bocca.' },
]

const RECIPES = [
  {
    title: { en: 'Chickpea and rosemary soup', it: 'Minestra di ceci e rosmarino' },
    text: {
      en: 'Cooked chickpeas, one clove of garlic, a sprig of rosemary and a little olive oil. Simmer gently for twenty minutes and serve with toasted bread.',
      it: 'Ceci lessati, uno spicchio d’aglio, un rametto di rosmarino e un filo d’olio. Cuoci piano per venti minuti e servi con pane tostato.',
    },
    by: { en: 'From Lucia, a neighbourhood volunteer', it: 'Dalla rubrica di Lucia, volontaria del quartiere' },
  },
  {
    title: { en: 'Baked apples with cinnamon', it: 'Mele cotte alla cannella' },
    text: {
      en: 'Cut two apples into wedges, add a little cinnamon and a spoon of water. Bake for thirty minutes.',
      it: 'Taglia due mele a spicchi, aggiungi un po’ di cannella e un cucchiaio d’acqua. In forno per trenta minuti.',
    },
    by: { en: 'From Lucia, a neighbourhood volunteer', it: 'Dalla rubrica di Lucia, volontaria del quartiere' },
  },
]

export function almanacFor(lang, date = new Date()) {
  const key = `${date.getMonth() + 1}-${date.getDate()}`
  const n = date.getDate()
  const r = RECIPES[n % RECIPES.length]
  return {
    weekday: date.toLocaleDateString(lang === 'it' ? 'it-IT' : 'en-GB', { weekday: 'long' }),
    day: date.getDate(),
    month: date.toLocaleDateString(lang === 'it' ? 'it-IT' : 'en-GB', { month: 'long' }),
    saint: SAINTS[key]?.[lang] || null,
    proverb: PROVERBS[n % PROVERBS.length][lang],
    recipe: { title: r.title[lang], text: r.text[lang], by: r.by[lang] },
  }
}

const ACT = [
  {
    id: 'walk',
    title: { en: 'Neighbourhood walk', it: 'Passeggiata del quartiere' },
    when: { en: 'Today, 4 pm', it: 'Oggi, ore 16:00' },
    where: { en: 'Linden Park, meet at the fountain', it: 'Parco dei Tigli, ritrovo alla fontana' },
    with: { en: 'With Luca and six neighbours', it: 'Con Luca e altri sei vicini' },
  },
  {
    id: 'gym',
    title: { en: 'Gentle exercise', it: 'Ginnastica dolce' },
    when: { en: 'Thursday, 10 am', it: 'Giovedì, ore 10:00' },
    where: { en: 'Parish hall, heated', it: 'Salone della parrocchia, riscaldato' },
    with: { en: 'Led by a volunteer physiotherapist', it: 'Con un volontario fisioterapista' },
  },
  {
    id: 'cards',
    title: { en: 'Card tournament', it: 'Torneo di carte' },
    when: { en: 'Saturday, 3:30 pm', it: 'Sabato, ore 15:30' },
    where: { en: 'Neighbourhood library', it: 'Biblioteca di quartiere' },
    with: { en: 'Briscola and scopa, played in pairs', it: 'Briscola e scopa, si gioca a coppie' },
  },
]

export function activities(lang) {
  return ACT.map((a) => ({
    id: a.id,
    title: a.title[lang],
    when: a.when[lang],
    where: a.where[lang],
    with: a.with[lang],
  }))
}

const HELP = {
  en: ['Change a light bulb', 'Do the shopping', 'Carry something heavy', 'A lift somewhere', 'Someone to talk to'],
  it: ['Cambiare una lampadina', 'Fare la spesa', 'Portare cose pesanti', 'Un passaggio', 'Fare due chiacchiere'],
}
export const helpOptions = (lang) => HELP[lang]

const SCAM = {
  en: ['A strange phone call', 'Someone at the door', 'A message or an email', 'They asked for money or codes'],
  it: ['Una telefonata strana', 'Qualcuno alla porta', 'Un messaggio o una email', 'Mi hanno chiesto soldi o codici'],
}
export const scamKinds = (lang) => SCAM[lang]
