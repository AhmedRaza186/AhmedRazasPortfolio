// Client-mode pricing. Prices are "starting from"; the final quote is agreed on WhatsApp.
// Pakistan prices are Ahmed's; the other regions are scaled from them for local budgets.

export const regions = {
  PK: { id: 'PK', label: 'Pakistan', currency: 'PKR', format: (n) => `Rs ${n.toLocaleString('en-PK')}` },
  GULF: { id: 'GULF', label: 'Gulf', currency: 'AED', format: (n) => `AED ${n.toLocaleString('en-US')}` },
  UKEU: { id: 'UKEU', label: 'UK & Europe', currency: 'GBP', format: (n) => `£${n.toLocaleString('en-GB')}` },
  NA: { id: 'NA', label: 'US, Canada & Australia', currency: 'USD', format: (n) => `$${n.toLocaleString('en-US')}` },
  ROW: { id: 'ROW', label: 'Rest of the world', currency: 'USD', format: (n) => `$${n.toLocaleString('en-US')}` },
};

export const regionOrder = ['PK', 'GULF', 'UKEU', 'NA', 'ROW'];

const GULF = ['AE', 'SA', 'QA', 'KW', 'OM', 'BH'];
const UKEU = [
  'GB', 'IE', 'FR', 'DE', 'NL', 'BE', 'LU', 'ES', 'PT', 'IT', 'AT', 'CH', 'SE', 'NO', 'DK', 'FI',
  'IS', 'PL', 'CZ', 'SK', 'HU', 'RO', 'BG', 'GR', 'HR', 'SI', 'EE', 'LV', 'LT', 'MT', 'CY',
];
const NA = ['US', 'CA', 'AU', 'NZ'];

export const regionForCountry = (code) => {
  if (!code) return null;
  if (code === 'PK') return 'PK';
  if (GULF.includes(code)) return 'GULF';
  if (UKEU.includes(code)) return 'UKEU';
  if (NA.includes(code)) return 'NA';
  return 'ROW';
};

// Fallback when the geo lookup fails: guess from the browser's time zone.
export const regionFromTimeZone = () => {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz === 'Asia/Karachi') return 'PK';
    if (/^Asia\/(Dubai|Riyadh|Qatar|Kuwait|Muscat|Bahrain)$/.test(tz)) return 'GULF';
    if (tz.startsWith('Europe/')) return 'UKEU';
    if (/^(America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Toronto|Vancouver|Edmonton|Halifax|Anchorage)|Australia\/|Pacific\/Auckland)/.test(tz)) return 'NA';
    return 'ROW';
  } catch {
    return 'ROW';
  }
};

export const packages = [
  {
    id: 'landing',
    name: 'Landing Page',
    pitch: 'One sharp page that explains what you sell and turns visitors into WhatsApp leads.',
    price: { PK: 20000, GULF: 750, UKEU: 250, NA: 300, ROW: 150 },
    includes: ['Single responsive page', 'WhatsApp & call buttons', 'Basic SEO & fast loading', 'Delivered in about a week'],
  },
  {
    id: 'business',
    name: 'Business Website',
    pitch: 'A full website for your brand: pages, products or services, and a way for customers to reach you.',
    price: { PK: 70000, GULF: 2500, UKEU: 800, NA: 1000, ROW: 500 },
    includes: ['Up to 8 pages', 'Product or service catalogue', 'Contact forms & WhatsApp', 'SEO setup & analytics'],
    featured: true,
  },
  {
    id: 'custom',
    name: 'Custom Software',
    pitch: 'Dashboards, admin portals and internal tools that run your operations, like Chota Boss OS.',
    price: { PK: 120000, GULF: 4500, UKEU: 1500, NA: 1800, ROW: 900 },
    includes: ['Admin dashboard & roles', 'Orders, stock, finance modules', 'Integrations (Shopify, WhatsApp)', 'Scoped to your workflow'],
  },
  {
    id: 'ai',
    name: 'AI Assistant',
    pitch: 'An assistant that answers customers and takes orders on your site or WhatsApp, even at 3 a.m.',
    price: { PK: 40000, GULF: 1500, UKEU: 450, NA: 550, ROW: 300 },
    includes: ['Trained on your products & FAQs', 'Website or WhatsApp', 'Text and voice notes', 'Hands off to you when needed'],
  },
  {
    id: 'care',
    name: 'Care Plan',
    pitch: 'Hosting, updates, small changes and support, so your site keeps working while you run the business.',
    price: { PK: 5000, GULF: 200, UKEU: 60, NA: 75, ROW: 35 },
    monthly: true,
    includes: ['Hosting & uptime checks', 'Small content changes', 'Security & dependency updates', 'WhatsApp support'],
  },
];
