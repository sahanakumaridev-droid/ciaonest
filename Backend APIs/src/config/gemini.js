'use strict';

// gemini-2.0-flash was shut down 2026-06-01 — use 2.5 family
const DEFAULT_MODEL = 'gemini-2.5-flash';

function getGeminiApiKey() {
  return process.env.GEMINI_API_KEY?.trim() || null;
}

function getGeminiModel() {
  return process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
}

function isGeminiConfigured() {
  return Boolean(getGeminiApiKey());
}

module.exports = {
  DEFAULT_MODEL,
  getGeminiApiKey,
  getGeminiModel,
  isGeminiConfigured,
};
