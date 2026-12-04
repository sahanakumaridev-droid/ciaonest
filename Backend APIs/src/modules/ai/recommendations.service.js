'use strict';

const prisma = require('../../config/database');
const { serializeProperty } = require('../../core/utils/property.serializer');
const { PROPERTY_INCLUDE } = require('../../repositories/property.repository');

const TYPE_MAP = {
  shared: 'SHARED_ROOM',
  private: 'PRIVATE_ROOM',
  apartment: 'APARTMENT',
  hostel: 'HOSTEL',
  portion: 'PORTION',
};

const GENDER_MAP = {
  boys: 'MALE',
  male: 'MALE',
  girls: 'FEMALE',
  female: 'FEMALE',
  coed: 'MIXED',
  mixed: 'MIXED',
};

const AMENITY_MAP = {
  wifi: 'WIFI',
  laundry: 'LAUNDRY',
  mess: 'MESS',
  meals: 'MESS',
  ac: 'AC',
  parking: 'PARKING',
  generator: 'GENERATOR',
  security: 'SECURITY',
  'study room': 'STUDY_AREA',
};

function band(score) {
  if (score >= 90) return 'Excellent';
  if (score >= 80) return 'Strong';
  if (score >= 70) return 'Good alternative';
  return 'Similar option';
}

function scoreProperty(property, prefs) {
  const reasons = [];
  let score = 40;
  const rent = Number(property.monthlyRent ?? 0);

  if (prefs.city && property.city) {
    if (property.city.toLowerCase().includes(prefs.city.toLowerCase())) {
      score += 12;
      reasons.push(`Same city (${property.city})`);
    }
  }
  if (prefs.area && property.area) {
    if (property.area.toLowerCase().includes(prefs.area.toLowerCase())) {
      score += 12;
      reasons.push(`Matches area (${property.area})`);
    } else {
      score += 4;
      reasons.push(`Nearby area option in ${property.city || 'the same market'}`);
    }
  }

  if (prefs.universityId && Array.isArray(property.universities)) {
    const hit = property.universities.some(
      (link) => (link.universityId ?? link.university?.id) === prefs.universityId,
    );
    if (hit) {
      score += 14;
      reasons.push('Linked to your selected university');
    }
  } else if (prefs.university) {
    const blob = `${property.nearestUniversity || ''} ${(property.universities || [])
      .map((u) => u.university?.name || u.name || '')
      .join(' ')}`.toLowerCase();
    if (blob.includes(prefs.university.toLowerCase())) {
      score += 12;
      reasons.push('Near the university you searched');
    }
  }

  if (prefs.maxRent && rent) {
    if (rent <= prefs.maxRent) {
      score += 16;
      reasons.push('Meets your budget');
    } else if (rent <= prefs.maxRent * 1.15) {
      score += 8;
      reasons.push(`Slightly above budget (Rs. ${rent.toLocaleString()} vs ${prefs.maxRent.toLocaleString()})`);
    } else {
      score += 2;
      reasons.push(`Above your stated budget (Rs. ${rent.toLocaleString()})`);
    }
  } else if (rent) {
    score += 6;
    reasons.push(`Listed rent Rs. ${rent.toLocaleString()}`);
  }

  if (prefs.minRent && rent && rent >= prefs.minRent) {
    score += 4;
  }

  if (prefs.propertyType && property.propertyType === prefs.propertyType) {
    score += 12;
    reasons.push('Same room / property type');
  } else if (prefs.propertyType && property.propertyType) {
    score += 3;
    reasons.push('Different room type than requested');
  }

  if (prefs.genderType && property.genderType === prefs.genderType) {
    score += 10;
    reasons.push('Matches gender preference');
  } else if (prefs.genderType && property.genderType === 'MIXED') {
    score += 5;
    reasons.push('Mixed occupancy listing');
  }

  const amenityKeys = (property.amenities || []).map((a) => a.amenity || a);
  const wanted = prefs.amenities || [];
  let amenityHits = 0;
  for (const a of wanted) {
    if (amenityKeys.includes(a)) amenityHits += 1;
  }
  if (wanted.length) {
    const ratio = amenityHits / wanted.length;
    score += Math.round(ratio * 10);
    if (amenityHits) reasons.push(`Includes ${amenityHits} of ${wanted.length} requested amenities`);
    else reasons.push('Amenities differ from your request');
  }

  score = Math.max(50, Math.min(99, score));
  return {
    score,
    band: band(score),
    reasons: reasons.slice(0, 4),
    explanation: `${score}% match because ${reasons.slice(0, 3).join('; ') || 'it is an available Active listing related to your search'}.`,
  };
}

const RecommendationsService = {
  async suggest(filters = {}) {
    const exclude = new Set((filters.excludeIds || []).map(Number));
    const propertyType = TYPE_MAP[String(filters.roomType || '').toLowerCase()] || null;
    const genderType = GENDER_MAP[String(filters.gender || '').toLowerCase()] || null;
    const amenities = (filters.facilities || [])
      .map((f) => AMENITY_MAP[String(f).toLowerCase()])
      .filter(Boolean);

    const where = { status: 'ACTIVE' };

    const relaxed = [];
    if (filters.city) relaxed.push({ city: { contains: String(filters.city).trim() } });
    if (filters.area) relaxed.push({ area: { contains: String(filters.area).trim() } });
    if (filters.universityId) {
      relaxed.push({ universities: { some: { universityId: filters.universityId } } });
    }
    if (filters.keyword) {
      const q = String(filters.keyword).trim();
      relaxed.push({
        OR: [
          { title: { contains: q } },
          { area: { contains: q } },
          { city: { contains: q } },
          { description: { contains: q } },
        ],
      });
    }

    if (relaxed.length) {
      where.OR = relaxed;
    }

    const rows = await prisma.property.findMany({
      where,
      include: PROPERTY_INCLUDE,
      take: 40,
      orderBy: [{ isFeatured: 'desc' }, { updatedAt: 'desc' }],
    });

    const prefs = {
      city: filters.city || null,
      area: filters.area || null,
      universityId: filters.universityId || null,
      university: filters.university || null,
      minRent: filters.minRent || null,
      maxRent: filters.maxRent || null,
      propertyType,
      genderType,
      amenities,
    };

    const scored = rows
      .filter((p) => !exclude.has(p.id))
      .map((p) => {
        const meta = scoreProperty(p, prefs);
        return {
          property: serializeProperty(p, { hideLandlordContact: false }),
          matchPercent: meta.score,
          band: meta.band,
          reasons: meta.reasons,
          explanation: meta.explanation,
        };
      })
      .sort((a, b) => b.matchPercent - a.matchPercent)
      .slice(0, 5);

    return {
      message: scored.length
        ? "We couldn't find an exact match. AI found these alternatives for you based on your search."
        : "We couldn't find an exact match, and there are no close Active listings to recommend right now.",
      items: scored,
    };
  },
};

module.exports = RecommendationsService;
