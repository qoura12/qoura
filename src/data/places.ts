export type City = 'Hurghada' | 'Sharm El-Sheikh';
export type PlaceCategory = 'Restaurants' | 'Hotels' | 'Activities';
export type PlaceId =
  | 'blue-lagoon'
  | 'al-sakia'
  | 'mamma-mia'
  | 'red-sea-snorkel'
  | 'desert-quad'
  | 'red-sea-hotel'
  | 'naama-seafood'
  | 'ras-mohammed'
  | 'savoy-sharm';

export type Place = {
  id: PlaceId;
  name: string;
  city: City;
  category: PlaceCategory;
  type: string;
  area: string;
  distance: string;
  rating: string;
  reviews: number;
  priceEgp: number;
  priceUnit: 'person' | 'night';
  priceTier: '$' | '$$' | '$$$';
  isOpen: boolean;
  hours: string;
  caption: string;
  description: string;
  color: string;
  popular?: boolean;
  reviewAuthor: string;
  reviewRating: string;
  reviewText: string;
};

export const places: Place[] = [
  {
    id: 'blue-lagoon',
    name: 'Blue Lagoon Fish House',
    city: 'Hurghada',
    category: 'Restaurants',
    type: 'Seafood',
    area: 'El Dahar',
    distance: '1.2 km',
    rating: '4.8',
    reviews: 286,
    priceEgp: 700,
    priceUnit: 'person',
    priceTier: '$$',
    isOpen: true,
    hours: '12:00 – 00:00',
    caption: 'Terrace at sunset',
    description:
      'Family-run seafood restaurant on the Hurghada waterfront. Grilled catch of the day, fresh salads and a shaded terrace over the Red Sea.',
    color: '#BED9EC',
    popular: true,
    reviewAuthor: 'Julia K. · Germany',
    reviewRating: '5.0',
    reviewText: 'Super fresh fish and a lovely sunset view. Staff were very friendly.',
  },
  {
    id: 'al-sakia',
    name: 'Al Sakia Egyptian Kitchen',
    city: 'Hurghada',
    category: 'Restaurants',
    type: 'Egyptian',
    area: 'Sakkala',
    distance: '2.4 km',
    rating: '4.6',
    reviews: 198,
    priceEgp: 350,
    priceUnit: 'person',
    priceTier: '$',
    isOpen: true,
    hours: '11:00 – 23:30',
    caption: 'Traditional tagines',
    description:
      'Authentic Egyptian home-style dining in Sakkala. Slow-cooked clay pot tagines, fresh baladi bread and mint tea.',
    color: '#F3E4C2',
    reviewAuthor: 'Omar H. · Egypt',
    reviewRating: '4.8',
    reviewText: 'Best molokhia and grilled kofta in Sakkala at great prices.',
  },
  {
    id: 'mamma-mia',
    name: 'Mamma Mia Seaside Grill',
    city: 'Hurghada',
    category: 'Restaurants',
    type: 'Italian',
    area: 'Hadaba',
    distance: '3.1 km',
    rating: '4.5',
    reviews: 154,
    priceEgp: 550,
    priceUnit: 'person',
    priceTier: '$$',
    isOpen: true,
    hours: '13:00 – 00:00',
    caption: 'Seafront dining',
    description:
      'Wood-fired pizzas, handmade pasta and grilled seafood overlooking the Hadaba promenade.',
    color: '#BDE4DC',
    reviewAuthor: 'Marco R. · Italy',
    reviewRating: '4.7',
    reviewText: 'Crisp wood-fired pizza and calm evening breeze right by the water.',
  },
  {
    id: 'red-sea-snorkel',
    name: 'Red Sea Snorkel Trip',
    city: 'Hurghada',
    category: 'Activities',
    type: 'Activity',
    area: 'Hurghada',
    distance: '3.5 km',
    rating: '4.9',
    reviews: 512,
    priceEgp: 900,
    priceUnit: 'person',
    priceTier: '$$',
    isOpen: true,
    hours: '08:00 – 16:30',
    caption: 'Giftun Island reefs',
    description:
      'Explore colorful coral reefs and clear Red Sea waters with a local guide. Equipment and refreshments are included.',
    color: '#BED9EC',
    popular: true,
    reviewAuthor: 'Lukas M. · Austria',
    reviewRating: '5.0',
    reviewText: 'Saw dolphins on the way out and crystal-clear coral gardens.',
  },
  {
    id: 'desert-quad',
    name: 'Desert Quad Safari',
    city: 'Hurghada',
    category: 'Activities',
    type: 'Activity',
    area: 'Hurghada Desert',
    distance: '14 km',
    rating: '4.7',
    reviews: 340,
    priceEgp: 650,
    priceUnit: 'person',
    priceTier: '$$',
    isOpen: true,
    hours: '09:00 – 18:00',
    caption: 'Sunset dune ride',
    description:
      'Guided quad bike tour through Eastern Desert valleys with a Bedouin tea stop at sunset.',
    color: '#F3E4C2',
    popular: true,
    reviewAuthor: 'Elena S. · Russia',
    reviewRating: '4.8',
    reviewText: 'Well-organized transfer and unforgettable desert sunset.',
  },
  {
    id: 'red-sea-hotel',
    name: 'Red Sea Beach Hotel',
    city: 'Hurghada',
    category: 'Hotels',
    type: 'Hotel',
    area: 'Sakkala',
    distance: '2.8 km',
    rating: '4.6',
    reviews: 421,
    priceEgp: 2400,
    priceUnit: 'night',
    priceTier: '$$$',
    isOpen: true,
    hours: 'Check-in 14:00',
    caption: 'Private sandy beach',
    description:
      'A relaxed beachfront stay with sea views, a swimming pool and easy access to Hurghada marina.',
    color: '#F3E4C2',
    reviewAuthor: 'Sophie L. · France',
    reviewRating: '4.6',
    reviewText: 'Clean rooms, warm pool and steps away from the marina.',
  },
  {
    id: 'naama-seafood',
    name: 'Naama Bay Seafood Terrace',
    city: 'Sharm El-Sheikh',
    category: 'Restaurants',
    type: 'Seafood',
    area: 'Naama Bay',
    distance: '1.1 km',
    rating: '4.8',
    reviews: 214,
    priceEgp: 750,
    priceUnit: 'person',
    priceTier: '$$',
    isOpen: true,
    hours: '12:00 – 01:00',
    caption: 'Bayfront tables',
    description:
      'Fresh Red Sea calamari, grilled sea bass and mezze platters overlooking Naama Bay.',
    color: '#BED9EC',
    popular: true,
    reviewAuthor: 'Nadia A. · UK',
    reviewRating: '4.9',
    reviewText: 'Lovely atmosphere and generous seafood platter.',
  },
  {
    id: 'ras-mohammed',
    name: 'Ras Mohammed Diving Trip',
    city: 'Sharm El-Sheikh',
    category: 'Activities',
    type: 'Activity',
    area: 'Ras Mohammed',
    distance: '18 km',
    rating: '4.9',
    reviews: 488,
    priceEgp: 1350,
    priceUnit: 'person',
    priceTier: '$$$',
    isOpen: true,
    hours: '07:30 – 16:00',
    caption: 'Protected coral park',
    description:
      'Full-day boat trip to Ras Mohammed National Park with two guided snorkel or dive stops and lunch onboard.',
    color: '#BDE4DC',
    popular: true,
    reviewAuthor: 'Daniel W. · Germany',
    reviewRating: '5.0',
    reviewText: 'Incredible visibility and attentive dive instructors.',
  },
  {
    id: 'savoy-sharm',
    name: 'Soho Bay Resort',
    city: 'Sharm El-Sheikh',
    category: 'Hotels',
    type: 'Hotel',
    area: 'Sharks Bay',
    distance: '4.2 km',
    rating: '4.7',
    reviews: 365,
    priceEgp: 3100,
    priceUnit: 'night',
    priceTier: '$$$',
    isOpen: true,
    hours: 'Check-in 14:00',
    caption: 'Lagoon pool & reef',
    description:
      'Resort stay in Sharks Bay featuring direct house-reef access, heated pools and evening dining.',
    color: '#F3E4C2',
    popular: true,
    reviewAuthor: 'Claire B. · Switzerland',
    reviewRating: '4.7',
    reviewText: 'Snorkeling right from the jetty was the highlight of our trip.',
  },
];
