'use strict';

const { getGeminiApiKey, getGeminiModel } = require('../../config/gemini');

const FALLBACK_MODELS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite'];

const FILTER_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    keyword: { type: 'STRING', nullable: true },
    city: { type: 'STRING', nullable: true },
    area: { type: 'STRING', nullable: true },
    universityId: { type: 'INTEGER', nullable: true },
    universityName: { type: 'STRING', nullable: true },
    minRent: { type: 'INTEGER', nullable: true },
    maxRent: { type: 'INTEGER', nullable: true },
    roomType: {
      type: 'STRING',
      nullable: true,
      enum: ['shared', 'private', 'apartment', 'hostel'],
    },
    gender: {
      type: 'STRING',
      nullable: true,
      enum: ['boys', 'girls', 'coed'],
    },
    facilities: {
      type: 'ARRAY',
      items: { type: 'STRING' },
      nullable: true,
    },
    verifiedOnly: { type: 'BOOLEAN', nullable: true },
  },
};

/**
 * @param {string} message
 */
function isQuotaOrDeprecatedModelError(message) {
  return /quota|limit:\s*0|429|shut down|deprecated/i.test(message);
}

/**
 * @param {string} model
 * @param {string} apiKey
 * @param {object} body
 */
async function callGeminiModel(model, apiKey, body) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const payload = await response.json();

  if (!response.ok) {
    const message = payload?.error?.message ?? `Gemini request failed (${response.status})`;
    const err = new Error(message);
    err.model = model;
    throw err;
  }

  const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    const err = new Error('Gemini returned an empty response');
    err.model = model;
    throw err;
  }

  return JSON.parse(text);
}

/**
 * @param {string} systemPrompt
 * @param {string} userPrompt
 * @param {object} [responseSchema]
 * @param {number} [temperature]
 * @returns {Promise<object>}
 */
async function generateJson(systemPrompt, userPrompt, responseSchema, temperature = 0.2) {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error('Gemini API key is not configured');
  }

  const body = {
    contents: [
      {
        role: 'user',
        parts: [{ text: `${systemPrompt}\n\nUser query:\n${userPrompt}` }],
      },
    ],
    generationConfig: {
      temperature,
      responseMimeType: 'application/json',
      ...(responseSchema ? { responseSchema } : {}),
    },
  };

  const primary = getGeminiModel();
  const models = [primary, ...FALLBACK_MODELS.filter((m) => m !== primary)];

  let lastError = null;
  for (const model of models) {
    try {
      return await callGeminiModel(model, apiKey, body);
    } catch (err) {
      lastError = err;
      if (!isQuotaOrDeprecatedModelError(err.message)) {
        throw err;
      }
    }
  }

  throw lastError ?? new Error('All Gemini models failed');
}

/**
 * @param {string} systemPrompt
 * @param {string} userPrompt
 * @returns {Promise<object>}
 */
async function generatePropertyFilters(systemPrompt, userPrompt) {
  return generateJson(systemPrompt, userPrompt, FILTER_RESPONSE_SCHEMA, 0.2);
}

module.exports = {
  generatePropertyFilters,
  generateJson,
  FILTER_RESPONSE_SCHEMA,
  isQuotaOrDeprecatedModelError,
};
