'use strict';

const prisma = require('../../config/database');
const logger = require('../../config/logger');
const { isGeminiConfigured } = require('../../config/gemini');
const { generatePropertyFilters } = require('./gemini.client');
const { normalizeParsedFilters, buildFallbackFilters } = require('./search.normalize');
const { parsedFiltersSchema } = require('./search.validator');

let contextCache = null;
let contextCacheAt = 0;
const CONTEXT_TTL_MS = 5 * 60 * 1000;

async function loadSearchContext() {
  const now = Date.now();
  if (contextCache && now - contextCacheAt < CONTEXT_TTL_MS) {
    return contextCache;
  }

  const [cities, areas, universities] = await Promise.all([
    prisma.city.findMany({
      where: { isActive: true },
      select: { name: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    }),
    prisma.area.findMany({
      where: { isActive: true },
      select: { name: true, city: { select: { name: true } } },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    }),
    prisma.university.findMany({
      where: { isActive: true },
      select: { id: true, name: true, shortName: true, city: { select: { name: true } } },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    }),
  ]);

  contextCache = { cities, areas, universities };
  contextCacheAt = now;
  return contextCache;
}

function buildSystemPrompt(context) {
  const cities = context.cities.map((c) => c.name).join(', ') || 'none';
  const areas = context.areas.map((a) => `${a.name} (${a.city.name})`).join('; ') || 'none';
  const universities = context.universities
    .map((u) => `${u.id}:${u.name}${u.shortName ? ` [${u.shortName}]` : ''}`)
    .join('; ') || 'none';

  return [
    'You parse natural-language student housing searches in Pakistan into structured property filters.',
    'Rules:',
    '- Use only city, area, and university values from the lists below when possible.',
    '- Prices are monthly rent in PKR. Typical range is 3000–60000.',
    '- roomType: shared | private | apartment | hostel',
    '- gender: boys | girls | coed',
    '- facilities: WiFi, Mess, AC, Parking, Security, Laundry, Generator',
    '- Put leftover descriptive text in keyword (e.g. "near campus", "quiet").',
    '- If budget is "under 15k", set maxRent to 15000. "15k-20k" → minRent 15000, maxRent 20000.',
    '- Return null for fields not mentioned.',
    '',
    `Cities: ${cities}`,
    `Areas: ${areas}`,
    `Universities (id:name): ${universities}`,
  ].join('\n');
}

const SearchService = {
  /**
   * @param {string} prompt
   */
  async parsePrompt(prompt) {
    const trimmed = prompt.trim();

    if (!isGeminiConfigured()) {
      return buildFallbackFilters(trimmed);
    }

    try {
      const context = await loadSearchContext();
      const systemPrompt = buildSystemPrompt(context);
      const raw = await generatePropertyFilters(systemPrompt, trimmed);
      const normalized = normalizeParsedFilters(raw, context);
      return parsedFiltersSchema.parse(normalized);
    } catch (err) {
      logger.warn({ err: err.message }, 'AI search parse failed — using keyword fallback');
      return buildFallbackFilters(trimmed);
    }
  },
};

module.exports = SearchService;
