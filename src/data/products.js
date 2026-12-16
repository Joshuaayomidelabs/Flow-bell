// Easy-to-edit Flowbell product catalog.
// Optional fields:
//   inStock: true | false (shows availability label when set)
//   featured: true (includes the product in the homepage hero switcher)
//   hidden: true (hides the product from the store without deleting it)
//   highlights: ['Label 1', 'Label 2'] (short factual callout labels shown on the hero product)
//   callouts: [{ label: 'Label', x: 50, y: 50 }] (percentage coordinates on the hero product image)
// Set `price: null` to display "Contact for price" and "Ask on WhatsApp".

export const allProducts = [
  { id: 1, name: 'Desk Lamp', category: 'Lighting', price: 10000, description: 'Desk lamp with a built-in plug socket and USB / Type-C ports, 5M cable, for study tables, workspaces and bedside use.', image: '/products/desk-lamp.webp' },
  { id: 8, name: 'Portable Rechargeable LED Bulb 48W', category: 'Lighting', price: null, description: 'Portable rechargeable 48W LED bulb with Bluetooth music playback and RGB light modes.', image: '/products/led-bulb-48w.webp' },
  { id: 9, name: 'Portable Rechargeable LED Bulb 80W', category: 'Lighting', price: null, description: 'Portable 80W rechargeable LED bulb for larger rooms, stalls, and workshops.', image: '/products/led-bulb-80w.webp' },
  { id: 11, name: 'Professional Photo & Video LED Light', category: 'Lighting', price: 35000, description: 'Professional photo and video LED light kit (Pro LED 600) with adjustable brightness and colour temperature (3200–6500K).', image: '/products/photo-video-led-light.webp' },
  // hidden until a product photo is added
  { id: 15, name: 'IP WiFi Camera', category: 'Security Cameras', price: 40000, description: 'WiFi-connected security camera for remote viewing from your mobile device.', image: '/placeholder-product.svg', hidden: true },
  { id: 16, name: 'HD Outdoor & Solar Smart Security Camera', category: 'Security Cameras', price: 60000, description: 'Outdoor solar-powered smart camera built for continuous property monitoring.', image: '/products/hd-solar-security-camera.webp', featured: true, highlights: ['Solar powered', 'WiFi'], callouts: [{ label: 'Solar powered', x: 40, y: 19 }, { label: 'WiFi', x: 83, y: 30 }] },
  { id: 19, name: 'Triple Lens Camera', category: 'Security Cameras', price: 70000, description: 'Three-lens security camera designed for wide compound and gate coverage.', image: '/products/triple-lens-camera.webp', featured: true, highlights: ['3 lenses', 'Weatherproof housing'], callouts: [{ label: '3 lenses', x: 31, y: 31 }, { label: 'Weatherproof housing', x: 74, y: 30 }] },
  { id: 21, name: 'Rivo Power Bank 30K', category: 'Solar & Power', price: 27000, description: 'Portable 30K power bank for extended mobile and device charging.', image: '/products/rivo-power-bank-30k.webp' },
  { id: 22, name: 'Rivo Power Bank 50K', category: 'Solar & Power', price: 35000, description: 'High-capacity 50K power bank built for multi-device backup charging.', image: '/products/rivo-power-bank-50k.webp', featured: true, highlights: ['Fast USB ports', '50K capacity'], callouts: [{ label: 'Fast USB ports', x: 41, y: 27 }, { label: '50K capacity', x: 64, y: 66 }] },
  { id: 24, name: 'XG Solar Flood Light 200W', category: 'Solar & Power', price: null, description: 'Solar-powered 200W flood light for compounds, yards, and building perimeters.', image: '/products/xg-solar-flood-light-200w.webp' },
  // hidden until a product photo is added
  { id: 25, name: 'XG Solar Flood Light 100W', category: 'Solar & Power', price: 12000, description: 'Solar-powered 100W flood light for gates, driveways, and exterior walls.', image: '/placeholder-product.svg', hidden: true },
  { id: 26, name: 'AKT USB Extension (4 ports)', category: 'Accessories', price: 8000, description: 'AKT extension socket with four sockets, two USB ports and one PD (USB-C) port. 2500W max power, 3-year warranty.', image: '/products/akt-usb-extension.webp' },
  { id: 27, name: 'Tower Power Socket (NO:854)', category: 'Accessories', price: 25000, description: 'Multi-outlet tower power socket with a built-in lamp, model NO:854.', image: '/products/tower-power-socket.webp' },
  { id: 28, name: 'Two-Sided Extension (ZOMC TX-2U)', category: 'Accessories', price: 9000, description: 'Two-sided power extension with 3 USB ports and 1 Type-C port, 5M cable, with overload protection switch.', image: '/products/two-sided-extension.webp' },
  { id: 29, name: 'itel Energy Power Tank (All-in-One ESS)', category: 'Solar & Power', price: 310000, description: 'All-in-one portable energy storage system from itel Energy (model IESS-05K10N) for home and business backup power.', image: '/products/itel-power-tank.webp' },
  { id: 30, name: 'Hikvision 4-Wire HD TVI Video Intercom Kit', category: 'Security Cameras', price: null, description: 'Video door intercom kit with an indoor monitor, HD TVI picture, plug and play, one press to call and door release.', image: '/products/hikvision-intercom-kit.webp' },
  { id: 31, name: 'AKT LED Panel Light 12W (Surface)', category: 'Lighting', price: 4000, description: 'Surface-mounted 12W LED panel light, 720lm, with a 2-year warranty.', image: '/products/akt-panel-light-12w.webp' },
  // hidden until a product photo is added
  { id: 32, name: 'AKT LED Panel Light 18W (Surface)', category: 'Lighting', price: 5000, description: 'Surface-mounted 18W LED panel light from AKT Lighting.', image: '/placeholder-product.svg', hidden: true },
];

// Products with hidden: true are not shown on the site. Remove that line to show a product again.
export const products = allProducts.filter((p) => !p.hidden);
