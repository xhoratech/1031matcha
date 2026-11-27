export interface HeroSlide {
  id: string;
  headlineLine1: string;
  headlineLine2: string;
  subtitle: string;
  image: string;
}

export interface IntroPillar {
  id: string;
  title: string;
  summary: string;
  extendedTitle: string;
  extendedBody: string;
  highlights: string[];
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
}

export interface MatchaProduct {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  onSale?: boolean;
  weight: string;
  origin: string;
  description: string;
  image: string;
  backImage?: string;
}

export const BRAND_LOGO_IMAGE = '/assets/aistudio/9240549D-3A2E-431D-96FA-343108F6A830_ef4e2866.PNG';
export const STRAWBERRY_POUCH_FRONT = '/assets/aistudio/3B3511A7-9DC2-4C88-B689-B89337FC71B9_e930a81c.PNG';
export const STRAWBERRY_POUCH_BACK = '/assets/aistudio/93437AAB-E93D-4CE5-B2EA-0FE2B9ECCB6F_e35ac368.PNG';
export const GREEN_POUCH_FRONT = '/src/assets/images/green_pouch_front_1795775824371.jpg';
export const GREEN_POUCH_BACK = '/assets/aistudio/5D5254DF-9C39-4857-AE70-E0118DA8CDB9_66adf106.PNG';
export const HERO_OVERHEAD_IMAGE = '/src/assets/images/hero_matcha_overhead_1795722987352.jpg';
export const POWDER_SPLASH_IMAGE = '/src/assets/images/banner_powder_splash_1795722989007.jpg';
export const KYUSU_VIDEO_IMAGE = '/src/assets/images/video_kyusu_ritual_1795722989120.jpg';
export const TEA_SET_BANNER_IMAGE = '/src/assets/images/banner_tea_set_collection_1795722988433.jpg';
export const DECOR_BOWL_IMAGE = '/src/assets/images/prod_bowl_pile_1795722990738.jpg';
export const DECOR_SPOON_IMAGE = '/src/assets/images/prod_bamboo_spoon_1795722991320.jpg';

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'energy-booster',
    headlineLine1: 'ENERGY',
    headlineLine2: 'BOOSTER',
    subtitle: 'Finely ground Japanese green tea for steady morning energy.',
    image: HERO_OVERHEAD_IMAGE,
  },
  {
    id: 'calm-focus',
    headlineLine1: 'CALM',
    headlineLine2: 'FOCUS',
    subtitle: 'Clean focus and clarity without the coffee crash or jitters.',
    image: TEA_SET_BANNER_IMAGE,
  },
  {
    id: 'pure-ritual',
    headlineLine1: 'PURE',
    headlineLine2: 'RITUAL',
    subtitle: '100% organic Japanese green tea made in small fresh batches.',
    image: KYUSU_VIDEO_IMAGE,
  },
];

export const INTRO_PILLARS: IntroPillar[] = [
  {
    id: 'whats-matcha',
    title: "WHAT'S MATCHA?",
    summary:
      'Matcha is finely ground green tea powder made from shaded Japanese tea leaves. You drink the whole leaf for richer nutrients.',
    extendedTitle: 'Whole Leaf Nutrition',
    extendedBody:
      'With regular tea, you steep the leaves and throw them away. With 1031matcha, you drink the whole ground leaf for more antioxidants and natural energy.',
    highlights: [
      '10x more antioxidants than steeped green tea',
      'Rich in natural L-theanine for calm focus',
      'Bright green color from natural chlorophyll',
    ],
  },
  {
    id: 'how-it-is-brewed',
    title: 'HOW IT IS BREWED',
    summary:
      'Add one teaspoon to a cup, pour warm water at 80°C, and whisk or stir until smooth and creamy.',
    extendedTitle: 'Simple 80°C Preparation',
    extendedBody:
      'Warm water just below a boil works best. Water between 75°C and 80°C keeps the flavor smooth, naturally sweet, and free from bitterness.',
    highlights: [
      'Add 2g (1 tsp) of 1031matcha into a cup',
      'Pour 70ml to 180ml of warm water at 80°C',
      'Whisk or stir well and enjoy hot or iced',
    ],
  },
  {
    id: 'how-we-grow-it',
    title: 'HOW WE GROW IT',
    summary:
      'Tea leaves are shaded for four weeks before harvest to keep their bright green color and smooth taste.',
    extendedTitle: 'Shaded Harvest in Japan',
    extendedBody:
      'Our partner farms in Uji, Japan cover young green tea leaves before picking. Shading boosts natural sweetness and keeps the leaves vibrant before grinding.',
    highlights: [
      '100% organic Japanese tea cultivation',
      'Slowly ground into smooth, fine powder',
      'Sealed fresh in resealable 150g pouches',
    ],
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't1',
    quote:
      'Switching my morning espresso for 1031matcha completely changed my workday. Zero jitters, creamy natural sweetness, and steady focus well into the afternoon.',
    author: 'ANTHEA COX',
    role: 'Architectural Designer',
  },
  {
    id: 't2',
    quote:
      'The stone-ground texture dissolves effortlessly with a bamboo chasen. You can smell the fresh Uji spring harvest the moment you open the tin.',
    author: 'KENJI TAKAHASHI',
    role: 'Ceramicist & Tea Collector',
  },
  {
    id: 't3',
    quote:
      'I keep both the Ceremonial Tin and the Culinary Bowl in our studio kitchen. Every latte pours vibrant emerald green without needing any added sweetener.',
    author: 'CLAIRE BENNETT',
    role: 'Wellness Studio Founder',
  },
];

export function formatNaira(amount: number): string {
  return `₦${Math.round(amount).toLocaleString('en-NG')}`;
}

export const PRODUCTS: MatchaProduct[] = [
  {
    id: 'strawberry-matcha-latte',
    name: '1031matcha Strawberry Latte Mix',
    price: 15000,
    weight: '150g Resealable Pouch',
    origin: 'Harvested in Uji, Japan',
    description:
      'Creamy strawberry matcha latte blend crafted with 1031 premium green tea powder, natural strawberry flavor, cane sugar, and silky non-dairy creamer. Ready with 180ml hot water at 80°C.',
    image: STRAWBERRY_POUCH_FRONT,
    backImage: STRAWBERRY_POUCH_BACK,
  },
  {
    id: 'ceremonial-tin',
    name: '1031matcha Green Tea Powder',
    price: 15000,
    weight: '150g Reserve Pouch',
    origin: 'Harvested in Uji, Japan',
    description:
      '100% pure, stone-milled organic matcha green tea powder with zero additives or preservatives. Smooth, vibrant, and ideal for traditional 80°C whisked tea or daily lattes.',
    image: GREEN_POUCH_FRONT,
    backImage: GREEN_POUCH_BACK,
  },
];

export const TEA_SET_COLLECTION_PRODUCT: MatchaProduct = {
  id: 'tea-set-collection',
  name: '1031matcha Tea Set Collection',
  price: 30000,
  weight: 'Duo Ritual Pouch Bundle',
  origin: 'Harvested in Uji, Japan',
  description:
    'Complete 1031matcha bundle pairing our 150g Pure Green Tea Powder Pouch and 150g Strawberry Matcha Latte Mix.',
  image: TEA_SET_BANNER_IMAGE,
};

export type MatchaVideoId = 'what-is-matcha' | 'benefits-of-matcha' | 'how-to-make-matcha';

export interface MatchaVideoGuide {
  id: MatchaVideoId;
  shortLabel: string;
  title: string;
  creator: string;
  duration: string;
  youtubeId: string;
  youtubeUrl: string;
  thumbnail: string;
  summary: string;
  chapters: { second: number; label: string }[];
}

export const VIDEO_GUIDES: MatchaVideoGuide[] = [
  {
    id: 'what-is-matcha',
    shortLabel: 'What Is Matcha?',
    title: 'What Exactly Is Matcha? The Truth Behind the Bright Green Tea',
    creator: 'History of Simple Things',
    duration: '06:14',
    youtubeId: 'JOkgYHsTlTY',
    youtubeUrl: 'https://www.youtube.com/watch?v=JOkgYHsTlTY',
    thumbnail: POWDER_SPLASH_IMAGE,
    summary:
      'See how shaded green tea leaves are picked, cleaned, and ground into smooth matcha powder.',
    chapters: [
      { second: 0, label: '01. Shaded green tea leaves vs regular tea' },
      { second: 12, label: '02. Slow grinding in Uji, Japan' },
      { second: 24, label: '03. Grades of matcha powder' },
    ],
  },
  {
    id: 'benefits-of-matcha',
    shortLabel: 'Benefits of Matcha',
    title: '10 Amazing Benefits of Matcha Tea (and Uses)',
    creator: 'Ryan Taylor',
    duration: '07:45',
    youtubeId: 'mlgI932CyR4',
    youtubeUrl: 'https://www.youtube.com/watch?v=mlgI932CyR4',
    thumbnail: HERO_OVERHEAD_IMAGE,
    summary:
      'Learn how whole leaf antioxidants and natural L-theanine support calm focus and clean energy.',
    chapters: [
      { second: 0, label: '01. Calm focus for 4 to 6 hours' },
      { second: 12, label: '02. High natural antioxidants' },
      { second: 24, label: '03. Simple everyday uses' },
    ],
  },
  {
    id: 'how-to-make-matcha',
    shortLabel: 'How to Make at Home',
    title: 'How to Make Matcha Green Tea in 3 Ways (Whisk, Frother & No Whisk)',
    creator: 'Honest Food Talks',
    duration: '04:32',
    youtubeId: 'b1I94kdpcew',
    youtubeUrl: 'https://www.youtube.com/watch?v=b1I94kdpcew',
    thumbnail: KYUSU_VIDEO_IMAGE,
    summary:
      'Easy home preparation at 78°C using a whisk, milk frother, or sealed jar with no clumps.',
    chapters: [
      { second: 0, label: '01. Sift 2g matcha into a cup' },
      { second: 10, label: '02. Pour 70ml warm water at 78°C' },
      { second: 20, label: '03. Whisk briskly or froth with milk' },
    ],
  },
];

