const chart = {
  columns: ['Size', 'Waist (in)', 'Length (in)'],
  rows: [['M', '26–28', '38'], ['L', '29–33', '40'], ['XL', '34–38', '41'], ['2XL', '39–42', '42']],
  note: 'All measurements are in inches and may vary by ±0.5.',
};
const piped = 'A sporty yet elegant silhouette, elevated with clean piping details.\nA relaxed oversized, wide-leg fit designed for comfort and movement.\nElasticated waistband with drawstring and functional pockets.\nA modern streetwear look for every day.';

const base = { sizes: ['M', 'L', 'XL', '2XL'], sizeChart: chart, material: 'Premium-quality fabric', category: 'Sweatpants', featured: true };

export const seedProducts = [
  { ...base, id: 'p1', slug: 'navy-piped-wide-leg-sweatpants', name: 'Navy Piped Wide-Leg Sweatpants', price: 9800, salePrice: 9000,
    description: piped, createdAt: 3, colors: [{ name: 'Navy', hex: '#1B2A5C', images: ['/img/navy.jpg'], price: null, salePrice: null }] },
  { ...base, id: 'p2', slug: 'parachute-sweatpants', name: 'Parachute Sweatpants', price: 10400, salePrice: null,
    description: piped, createdAt: 2, colors: [
      { name: 'Black', hex: '#0D0D0D', images: ['/img/black.jpg'], price: null, salePrice: null },
      { name: 'Grey', hex: '#B8BAC0', images: ['/img/grey.jpg'], price: 9400, salePrice: null },
    ] },
  { ...base, id: 'p3', slug: 'slate-wide-leg-sweatpants', name: 'Slate Wide-Leg Sweatpants', price: 9200, salePrice: null,
    description: 'A clean, relaxed wide-leg silhouette in slate.\nAn oversized fit designed for comfort and movement.\nElasticated waistband for an easy fit.\nA modern streetwear look for every day.',
    createdAt: 1, colors: [{ name: 'Slate', hex: '#6F7690', images: ['/img/slate.jpg'], price: null, salePrice: null }] },
];

export const defaultSettings = {
  heroEyebrow: 'Zentura · Est. 2026',
  heroTitle: 'Wear Your Story',
  heroText: 'Tailored essentials cut for a Sri Lankan wardrobe built to move between office, evening and everything after.',
  heroImage: '/img/hero.jpg',
  storyImage: '/img/story.jpg',
  about: "Zentura was built on a simple idea: luxury doesn't need to shout. We work in small batches, ship island-wide, and take every order through a real conversation on WhatsApp.",
  whatsapp: '94768257475',
  phone: '076 825 7475',
  email: '',
  address: 'Online store, Sri Lanka',
  hours: '',
  instagram: '',
  facebook: '',
  tiktok: '',
  deliveryFee: 450,
  deliveryTime: '2–5 days',
  codAdvance: 500,
};
