'use strict';

const { isGeminiConfigured } = require('../../config/gemini');
const { generateJson } = require('../search/gemini.client');
const logger = require('../../config/logger');

const LISTING_SCHEMA = {
  type: 'OBJECT',
  properties: {
    title: { type: 'STRING' },
    description: { type: 'STRING' },
    shortDescription: { type: 'STRING' },
    city: { type: 'STRING', nullable: true },
    area: { type: 'STRING', nullable: true },
    address: { type: 'STRING', nullable: true },
    type: {
      type: 'STRING',
      enum: ['Hostel', 'Shared Room', 'Private Room', 'Apartment', 'Portion'],
    },
    gender: { type: 'STRING', enum: ['Male', 'Female', 'Mixed'] },
    rent: { type: 'INTEGER', nullable: true },
    deposit: { type: 'INTEGER', nullable: true },
    totalRooms: { type: 'INTEGER', nullable: true },
    availableRooms: { type: 'INTEGER', nullable: true },
    facilities: { type: 'ARRAY', items: { type: 'STRING' } },
    rules: { type: 'ARRAY', items: { type: 'STRING' } },
    highlights: { type: 'ARRAY', items: { type: 'STRING' } },
  },
  required: ['title', 'description', 'shortDescription', 'type', 'gender', 'facilities', 'rules', 'highlights'],
};

const PRESET = [
  'WiFi', 'Laundry', 'Mess / Meal Service', 'AC', 'CCTV', 'Security Guard',
  'Attached Bathroom', 'Heating System', 'Fully Furnished', 'Study Room', 'Gym',
  'Kitchen Access', 'Parking', 'Generator Backup', 'Water Filtration / RO Plant',
  'Housekeeping', 'Rooftop', 'Common Lounge / TV Lounge', 'Elevator (Lift)',
  'Nearby Public Transport', 'Balcony', 'Refrigerator', 'Microwave',
  'Washing Machine', 'Geyser (Hot Water)', 'Prayer Area', 'Power Backup (UPS)',
  'Garden / Outdoor Sitting Area',
];

function extractNumber(text, patterns) {
  for (const re of patterns) {
    const m = text.match(re);
    if (m) {
      const n = Number(String(m[1]).replace(/,/g, ''));
      if (Number.isFinite(n) && n > 0) return n;
    }
  }
  return null;
}

function normalizeK(n) {
  if (n == null) return null;
  if (n >= 500 && n < 3000) return n; // already PKR-ish small
  if (n > 0 && n <= 80) return n * 1000; // 18 -> 18000
  return n;
}

function detectType(text) {
  if (/\bhostel\b/i.test(text)) return 'Hostel';
  if (/\bprivate\b/i.test(text)) return 'Private Room';
  if (/\bapartment|flat\b/i.test(text)) return 'Apartment';
  if (/\bportion\b/i.test(text)) return 'Portion';
  if (/\bshared\b/i.test(text)) return 'Shared Room';
  return 'Hostel';
}

function detectGender(text) {
  if (/\bgirls?|female|women\b/i.test(text)) return 'Female';
  if (/\bboys?|male|men\b/i.test(text)) return 'Male';
  if (/\bco-?ed|mixed\b/i.test(text)) return 'Mixed';
  return 'Mixed';
}

function detectFacilities(text) {
  const found = [];
  const map = [
    [/wifi|wi-fi|internet/i, 'WiFi'],
    [/mess|meal|khana|food/i, 'Mess / Meal Service'],
    [/\bac\b|air.?cond/i, 'AC'],
    [/laundry|washing/i, 'Laundry'],
    [/parking/i, 'Parking'],
    [/generator/i, 'Generator Backup'],
    [/ups|power backup/i, 'Power Backup (UPS)'],
    [/security guard|guard/i, 'Security Guard'],
    [/cctv|camera/i, 'CCTV'],
    [/furnished/i, 'Fully Furnished'],
    [/study/i, 'Study Room'],
    [/gym/i, 'Gym'],
    [/kitchen/i, 'Kitchen Access'],
    [/lift|elevator/i, 'Elevator (Lift)'],
    [/transport|bus|metro/i, 'Nearby Public Transport'],
    [/geyser|hot water/i, 'Geyser (Hot Water)'],
    [/ro |filtration/i, 'Water Filtration / RO Plant'],
  ];
  for (const [re, label] of map) {
    if (re.test(text) && !found.includes(label)) found.push(label);
  }
  return found;
}

function fallbackOrganize(rawText) {
  const rent = normalizeK(extractNumber(rawText, [
    /(?:rs\.?|pkr|rent|monthly)?\s*(\d{1,3}(?:,\d{3})+|\d+)\s*(?:k|hazar|thousand)?/i,
    /(\d+)\s*(?:k|hazar)/i,
  ]));
  const type = detectType(rawText);
  const gender = detectGender(rawText);
  const facilities = detectFacilities(rawText);
  const cityMatch = rawText.match(/\b(Lahore|Islamabad|Karachi|Rawalpindi|Faisalabad|Multan|Peshawar)\b/i);
  const areaMatch = rawText.match(/\bnear\s+([A-Za-z][A-Za-z0-9 .&-]{2,40})/i);

  const loc = [areaMatch?.[1], cityMatch?.[1]].filter(Boolean).join(', ');
  const titleParts = [
    gender === 'Female' ? 'Girls' : gender === 'Male' ? 'Boys' : 'Student',
    type,
    loc ? `Near ${loc}` : null,
    facilities.includes('WiFi') ? 'Wi-Fi' : null,
    facilities.includes('Mess / Meal Service') ? 'Meals' : null,
  ].filter(Boolean);

  const title = titleParts.slice(0, 6).join(' — ').slice(0, 120) || 'Student Housing Listing';
  const description = rawText
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${p.replace(/</g, '')}</p>`)
    .join('');

  return {
    title,
    description: description || `<p>${rawText.slice(0, 2000)}</p>`,
    shortDescription: rawText.replace(/\s+/g, ' ').trim().slice(0, 180),
    city: cityMatch ? cityMatch[1] : null,
    area: areaMatch ? areaMatch[1].trim() : null,
    address: null,
    type,
    gender,
    rent,
    deposit: null,
    totalRooms: null,
    availableRooms: null,
    facilities,
    rules: [],
    highlights: facilities.slice(0, 5),
    source: 'fallback',
  };
}

function sanitizeOrganized(data, rawText) {
  const facilities = Array.isArray(data.facilities)
    ? [...new Set(data.facilities.map((f) => String(f).trim()).filter(Boolean))]
        .slice(0, 20)
        .map((f) => PRESET.find((p) => p.toLowerCase() === f.toLowerCase()) || f)
    : [];

  const description = String(data.description || '').trim();
  const html = /<\/?[a-z][\s\S]*>/i.test(description)
    ? description
    : description.split(/\n+/).map((p) => `<p>${p}</p>`).join('');

  return {
    title: String(data.title || '').trim().slice(0, 191),
    description: html.slice(0, 20000),
    shortDescription: String(data.shortDescription || '').trim().slice(0, 280),
    city: data.city ? String(data.city).trim() : null,
    area: data.area ? String(data.area).trim() : null,
    address: data.address ? String(data.address).trim() : null,
    type: ['Hostel', 'Shared Room', 'Private Room', 'Apartment', 'Portion'].includes(data.type)
      ? data.type
      : 'Hostel',
    gender: ['Male', 'Female', 'Mixed'].includes(data.gender) ? data.gender : 'Mixed',
    rent: Number.isFinite(Number(data.rent)) ? Number(data.rent) : null,
    deposit: Number.isFinite(Number(data.deposit)) ? Number(data.deposit) : null,
    totalRooms: Number.isFinite(Number(data.totalRooms)) ? Number(data.totalRooms) : null,
    availableRooms: Number.isFinite(Number(data.availableRooms)) ? Number(data.availableRooms) : null,
    facilities,
    rules: Array.isArray(data.rules) ? data.rules.map(String).filter(Boolean).slice(0, 12) : [],
    highlights: Array.isArray(data.highlights) ? data.highlights.map(String).filter(Boolean).slice(0, 8) : [],
    notesFromLandlord: rawText.slice(0, 500),
  };
}

const SYSTEM = [
  'You organize a landlord’s raw student-housing notes into a structured CiaoNest listing.',
  'CRITICAL: Do not invent amenities, facilities, prices, locations, room counts, or claims that are not in the notes.',
  'If a field is not stated, use null or an empty array.',
  'Only list facilities that the landlord mentioned. Map to common labels when obvious (wifi→WiFi, food/mess→Mess / Meal Service).',
  'Write a professional title and description that only restate provided facts.',
  'type must be one of: Hostel, Shared Room, Private Room, Apartment, Portion.',
  'gender must be one of: Male, Female, Mixed.',
  'Prices are monthly PKR integers. Convert 18k or 18 hazar to 18000.',
  'description may be HTML paragraphs. Keep it truthful.',
].join('\n');

const ListingOrganizeService = {
  async organize(rawText) {
    const trimmed = rawText.trim();
    if (!isGeminiConfigured()) {
      return { ...sanitizeOrganized(fallbackOrganize(trimmed), trimmed), source: 'fallback' };
    }

    try {
      const raw = await generateJson(SYSTEM, trimmed, LISTING_SCHEMA, 0.15);
      return { ...sanitizeOrganized(raw, trimmed), source: 'ai' };
    } catch (err) {
      logger.warn({ err: err.message }, 'Listing organize AI failed — using parser fallback');
      return { ...sanitizeOrganized(fallbackOrganize(trimmed), trimmed), source: 'fallback' };
    }
  },
};

module.exports = ListingOrganizeService;
