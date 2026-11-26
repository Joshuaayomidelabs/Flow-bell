// Central site configuration for Flowbell.

export const siteConfig = {
  brandName: 'Flowbell',
  fullName: 'Flowbell – Licensed Electric Solutions',
  tagline: 'Powering Homes, Securing Properties, Inspiring Innovation!',
  brandLine: 'Modern Technology · Innovation · Excellence',
  location: 'Lagos, Nigeria',

  // Path to your uploaded logo inside /public
  logoPath: '/logo.jpeg',

  phone1: '+234 701 898 5534',
  phone2: '+234 909 831 8190',
  whatsappNumber: '2347018985534',
  address: 'No. 2 Progress Road, Oja Oba, Abule Egba, Lagos State',
  directionsUrl:
    'https://www.google.com/maps/search/?api=1&query=No+2+Progress+Road+Oja+Oba+Abule+Egba+Lagos',
  email: '', // Leave empty to hide email across the site until confirmed
  openingHours: 'Mon–Sat, 9AM–6PM', // PLACEHOLDER – confirm
  delivery: 'Lagos-wide delivery', // PLACEHOLDER – confirm

  // Bottom bar fact blocks on the homepage hero
  heroFacts: [
    { value: 'Lagos-wide delivery', label: 'Delivery' }, // PLACEHOLDER – confirm
    { value: 'Mon–Sat, 9AM–6PM', label: 'Opening hours' }, // PLACEHOLDER – confirm
    { value: '+234 701 898 5534', label: 'Phone' },
    { value: 'Direct orders', label: 'WhatsApp' },
  ],

  // Social links — leave empty ('') to hide the link on the site
  socials: {
    instagram: 'https://instagram.com/flowbell_electrics',
    tiktok: 'https://www.tiktok.com/@flowbell_electrics',
  },
};

export const CATEGORIES = [
  'Lighting',
  'Security Cameras',
  'Solar & Power',
  'Accessories',
];
