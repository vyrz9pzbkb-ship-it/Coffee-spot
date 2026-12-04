/* =====================================================================
   Coffee Spot by Chefe: editable data
   ---------------------------------------------------------------------
   This is the ONLY file you need to touch to change the menu, prices,
   opening hours and links. Save, refresh, done. No build step.
   ===================================================================== */

/* ---------------------------------------------------------------------
   TODO (menu): confirm items and fill in real prices.
   - price: a number in euros (e.g. 0.8) or null to hide the price.
   - name / desc: { pt, en } texts.
   - image: optional path in /assets (null = no image, shows an icon).
   The items below are only a starting point: check them against the
   real menu, then add, remove or reorder freely.
   --------------------------------------------------------------------- */
export const MENU = [
  {
    id: 'cafe',
    icon: 'cup',
    price: null, // TODO: price
    name: { pt: 'Café', en: 'Espresso' },
    desc: { pt: 'A bica: curta, intensa e muito aromática.', en: 'The Portuguese "bica": short, intense and very aromatic.' },
  },
  {
    id: 'galao',
    icon: 'glass',
    price: null, // TODO: price
    name: { pt: 'Galão', en: 'Galão' },
    desc: { pt: 'Café com muito leite, servido em copo alto.', en: 'Espresso with plenty of milk, served in a tall glass.' },
  },
  {
    id: 'meia-de-leite',
    icon: 'mug',
    price: null, // TODO: price
    name: { pt: 'Meia de leite', en: 'Meia de leite' },
    desc: { pt: 'Metade café, metade leite, em chávena.', en: 'Half coffee, half milk, in a cup.' },
  },
  {
    id: 'pastel-de-nata',
    icon: 'tart',
    price: null, // TODO: price
    name: { pt: 'Pastel de nata', en: 'Pastel de nata' },
    desc: { pt: 'O clássico português. Um dos favoritos da casa.', en: 'The Portuguese classic. A house favourite.' },
  },
  {
    id: 'caseiros',
    icon: 'cake',
    price: null, // TODO: price
    name: { pt: 'Bolos caseiros', en: 'Homemade cakes' },
    desc: { pt: 'Feitos em casa. Pergunte pelos do dia.', en: 'Made in-house. Ask what is on today.' },
  },
  {
    id: 'torrada',
    icon: 'toast',
    price: null, // TODO: price
    name: { pt: 'Torrada', en: 'Toast' },
    desc: { pt: 'Pão torrado com manteiga, para acompanhar o café.', en: 'Buttered toast to go with your coffee.' },
  },
];

/* ---------------------------------------------------------------------
   TODO (hours): fill in the full opening hours.
   Known so far: closes at 18:00. Use "HH:MM" strings, or
   closed: true for a closed day. While opens is null for every day,
   the site shows only "Closes at 18:00" plus a "full hours soon" note.
   --------------------------------------------------------------------- */
export const HOURS = [
  { day: { pt: 'Segunda', en: 'Monday' },    opens: null, closes: '18:00', closed: false }, // TODO
  { day: { pt: 'Terça',   en: 'Tuesday' },   opens: null, closes: '18:00', closed: false }, // TODO
  { day: { pt: 'Quarta',  en: 'Wednesday' }, opens: null, closes: '18:00', closed: false }, // TODO
  { day: { pt: 'Quinta',  en: 'Thursday' },  opens: null, closes: '18:00', closed: false }, // TODO
  { day: { pt: 'Sexta',   en: 'Friday' },    opens: null, closes: '18:00', closed: false }, // TODO
  { day: { pt: 'Sábado',  en: 'Saturday' },  opens: null, closes: '18:00', closed: false }, // TODO
  { day: { pt: 'Domingo', en: 'Sunday' },    opens: null, closes: '18:00', closed: false }, // TODO
];

/* ---------------------------------------------------------------------
   Business facts and links (real data, keep in sync with index.html
   JSON-LD if you change anything here).
   --------------------------------------------------------------------- */
const ADDRESS = 'Rua Professor Henrique Barrilaro Ruas 118, Loja B, 2775-390 Parede, Portugal';

export const BUSINESS = {
  name: 'Coffee Spot by Chefe',
  address: ADDRESS,
  googleRating: 5.0,
  googleReviews: 37,
  tripadvisorRating: 5.0,
  links: {
    directions: 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent('Coffee Spot by Chefe, ' + ADDRESS),
    googleMaps: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Coffee Spot by Chefe, ' + ADDRESS),
    facebook: 'https://www.facebook.com/p/Coffee-Spot-by-Chefe-61571815149404/',
    tripadvisor: 'https://www.tripadvisor.pt/Restaurant_Review-g1426241-d32969044-Reviews-Coffee_Spot_By_Chefe-Parede_Lisbon_District_Central_Portugal.html',
  },
};
