import {
  ArrowUpFromLine,
  Bath,
  Battery,
  BookOpen,
  Bus,
  ChefHat,
  CircleDot,
  Cctv,
  Droplets,
  Dumbbell,
  Flame,
  Home,
  Microwave,
  ParkingCircle,
  Refrigerator,
  Shield,
  Shirt,
  Sofa,
  Sparkles,
  ThermometerSun,
  Trees,
  Tv,
  UtensilsCrossed,
  WashingMachine,
  Wifi,
  Wind,
  Zap,
  Landmark,
} from 'lucide-react';

export const PRESET_FACILITY_LABELS = [
  'WiFi',
  'Laundry',
  'Mess / Meal Service',
  'AC',
  'CCTV',
  'Security Guard',
  'Attached Bathroom',
  'Heating System',
  'Fully Furnished',
  'Study Room',
  'Gym',
  'Kitchen Access',
  'Parking',
  'Generator Backup',
  'Water Filtration / RO Plant',
  'Housekeeping',
  'Rooftop',
  'Common Lounge / TV Lounge',
  'Elevator (Lift)',
  'Nearby Public Transport',
  'Balcony',
  'Refrigerator',
  'Microwave',
  'Washing Machine',
  'Geyser (Hot Water)',
  'Prayer Area',
  'Power Backup (UPS)',
  'Garden / Outdoor Sitting Area',
];

export const LEGACY_FACILITY_LABELS = ['Mess', 'Generator', 'Security', 'Study Area'];

const PRESET_LOOKUP = new Set(
  [...PRESET_FACILITY_LABELS, ...LEGACY_FACILITY_LABELS].map((label) => label.toLowerCase()),
);

/** @param {string} label */
export function isPresetFacility(label) {
  return PRESET_LOOKUP.has(String(label ?? '').trim().toLowerCase());
}

/** @param {string} label */
export function resolvePresetFacilityLabel(label) {
  const trimmed = String(label ?? '').trim();
  const aliases = {
    Mess: 'Mess / Meal Service',
    Generator: 'Generator Backup',
    'Study Area': 'Study Room',
  };
  return aliases[trimmed] ?? trimmed;
}

/** @type {Record<string, import('lucide-react').LucideIcon>} */
export const FACILITY_ICONS = {
  WiFi: Wifi,
  Laundry: Shirt,
  'Mess / Meal Service': UtensilsCrossed,
  Mess: UtensilsCrossed,
  AC: Wind,
  CCTV: Cctv,
  'Security Guard': Shield,
  Security: Shield,
  'Attached Bathroom': Bath,
  'Heating System': Flame,
  'Fully Furnished': Sofa,
  'Study Room': BookOpen,
  'Study Area': BookOpen,
  Gym: Dumbbell,
  'Kitchen Access': ChefHat,
  Parking: ParkingCircle,
  'Generator Backup': Zap,
  Generator: Zap,
  'Water Filtration / RO Plant': Droplets,
  Housekeeping: Sparkles,
  Rooftop: Home,
  'Common Lounge / TV Lounge': Tv,
  'Elevator (Lift)': ArrowUpFromLine,
  'Nearby Public Transport': Bus,
  Balcony: Home,
  Refrigerator: Refrigerator,
  Microwave: Microwave,
  'Washing Machine': WashingMachine,
  'Geyser (Hot Water)': ThermometerSun,
  'Prayer Area': Landmark,
  'Power Backup (UPS)': Battery,
  'Garden / Outdoor Sitting Area': Trees,
};

/** @param {string} label */
export function getFacilityIcon(label) {
  const resolved = resolvePresetFacilityLabel(label);
  return FACILITY_ICONS[resolved] ?? FACILITY_ICONS[label] ?? CircleDot;
}
