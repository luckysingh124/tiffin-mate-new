// Unsplash photos, each checked with curl (HTTP 200) and looked at on 3 Dec 2026. Every id appears exactly once in
// this file, so no photo is ever shown in two places (hero, a kitchen cover, a cuisine tile). Kitchens without a photo
// get a monogram tile (see Cover in components/student/KitchenCard.tsx), never a repeated stock photo.
const u = (id, w = 900) => `https://images.unsplash.com/photo-${id}?w=${w}&q=70&auto=format&fit=crop`;
/** Hero: a spread of small bowls, used by no kitchen. */
export const HERO_PHOTO = u('1665660710687-b44c50751054', 1600);
/** One cover per seeded kitchen, matched to its cuisine. Keyed by slug. */
export const SEED_COVERS = {
  'amma-s-kitchen': u('1625398407796-82650a8c135f'), // banana-leaf meal
  'punjabi-rasoi': u('1565557623262-b51c2513a641'), // butter chicken, naan
  'ghar-ka-swaad': u('1546833999-b9f581a1996d'), // steel thali, roti, dal
  'kolkata-kitchen': u('1574484284002-952d92456975'), // fish curry
  'fitbox-meals': u('1532550907401-a500c9a57435'), // grilled chicken, lemon
  'mumbai-dabba-co': u('1606491956689-2ea866880c84'), // pav, bhaji
  'hyderabadi-handi': u('1563379091339-03b21ab4a4f8'), // biryani handi
};
/** Stock covers a new vendor can pick from; none is used by a seeded kitchen. */
export const FOOD_PHOTOS = [
  u('1505253758473-96b7015fcd40'), // pan curry with naan
  u('1534939561126-855b8675edd7'), // red curry bowl
  u('1567188040759-fb8a883dc6d8'), // paneer tikka sizzler
  u('1588166524941-3bf61a9c41db'), // paneer curry, rice
  u('1589302168068-964664d93dc0'), // biryani platter
  u('1599487488170-d11ec9c172f0'), // kebabs on the grill
  u('1604908176997-125f25cc6f3d'), // kadhai paneer
  u('1606471191009-63994c53433b'), // curry bowl
  u('1606843046080-45bf7a23c39f'), // mutton spread
  u('1618449840665-9ed506d73a34'), // green curry
  u('1623689046286-01d812cc8bad'), // chilli chicken
  u('1628294895950-9805252327bc'), // chicken tikka skewers
  u('1630383249896-424e482df921'), // idli, vada, sambar
  u('1645177628172-a94c1f96e6db'), // tomato rice
];
/** "What's on your mind?" tiles. `cuisine` matches kitchen cuisines and menu dishes; `diet` filters by diet. */
export const CUISINE_TILES = [
  { label: 'North Indian', img: u('1631452180519-c014fe946bc7', 400), cuisine: 'North Indian' }, // paneer butter masala
  { label: 'South Indian', img: u('1668236543090-82eba5ee5976', 400), cuisine: 'South Indian' }, // masala dosa
  { label: 'Pure veg', img: u('1512621776951-a57141f2eefd', 400), diet: 'veg' }, // veg bowl
  { label: 'Punjabi', img: u('1610057099443-fde8c4d50f91', 400), cuisine: 'Punjabi' }, // tandoori chicken
  { label: 'Bengali', img: u('1559847844-5315695dadae', 400), cuisine: 'Bengali' }, // prawn curry, rice
  { label: 'High protein', img: u('1546069901-ba9599a7e63c', 400), cuisine: 'High protein' }, // protein bowl
  { label: 'Biryani', img: u('1630851840633-f96999247032', 400), cuisine: 'Biryani' }, // biryani bowl
  { label: 'Gujarati', img: u('1567337710282-00832b415979', 400), cuisine: 'Gujarati' }, // dal thali
  { label: 'Maharashtrian', img: u('1610192244261-3f33de3f55e4', 400), cuisine: 'Maharashtrian' }, // misal-style plate
  { label: 'Jain', img: u('1626777552726-4a6b54c97e46', 400), cuisine: 'Jain' }, // small thali
  { label: 'Thali', img: u('1680993032090-1ef7ea9b51e5', 400), cuisine: 'Thali' }, // thali with puri
  { label: 'Dal-chawal', img: u('1585937421612-70a008356fbe', 400), cuisine: 'Dal' }, // curries with rice
  { label: 'Paratha', img: u('1617692855027-33b14f061079', 400), cuisine: 'Paratha' }, // flatbreads on a leaf
  { label: 'Khichdi', img: u('1603133872878-684f208fb84b', 400), cuisine: 'Khichdi' }, // spiced rice
  { label: 'Fish', img: u('1574653853027-5382a3d23a15', 400), cuisine: 'Fish' }, // fish curry pot
  { label: 'Non-veg', img: u('1596797038530-2c107229654b', 400), diet: 'nonveg' }, // chicken curry
];
/** The three hero entry cards (circular crops). */
export const ENTRY_PHOTOS = {
  plans: u('1596560548464-f010549b84d7', 400), // veg pulao
  compare: u('1601050690117-94f5f6fa8bd7', 400), // samosas with chutneys
  kitchens: u('1512058564366-18510be2db19', 400), // rice in a pan
};
