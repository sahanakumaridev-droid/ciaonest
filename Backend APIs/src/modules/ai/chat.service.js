'use strict';

const { isGeminiConfigured } = require('../../config/gemini');
const { generateJson } = require('../search/gemini.client');
const logger = require('../../config/logger');
const { ENTRIES, UNKNOWN_REPLY } = require('./knowledge-base');

const STOP = new Set([
  'the', 'a', 'an', 'is', 'are', 'do', 'does', 'can', 'i', 'you', 'to', 'for',
  'of', 'and', 'or', 'on', 'in', 'my', 'me', 'we', 'what', 'how', 'where',
  'when', 'who', 'please', 'tell', 'about', 'this', 'that', 'your', 'our',
]);

const GREETINGS = /^(hi|hii|hello|hey|salam|salaam|assalam|yo|good\s+(morning|afternoon|evening))[\s!.]*$/i;

function tokens(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06ff\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP.has(t));
}

function retrieve(question, limit = 8) {
  const qLower = String(question || '').toLowerCase().trim();
  const qTokens = tokens(question);
  if (!qTokens.length && !qLower) return [];

  const scored = ENTRIES.map((entry) => {
    const qTitle = entry.question.toLowerCase();
    const hay = `${qTitle} ${entry.answer}`.toLowerCase();
    let hits = 0;
    for (const t of qTokens) {
      if (hay.includes(t)) hits += 1;
    }
    const titleHits = tokens(entry.question).filter((t) => qTokens.includes(t)).length;
    let score = hits + titleHits * 3;
    if (qTitle === qLower) score += 30;
    if (qLower.length > 8 && qTitle.includes(qLower)) score += 12;
    if (qLower.length > 12 && qTitle.startsWith(qLower.slice(0, Math.min(24, qLower.length)))) {
      score += 4;
    }
    return { entry, score, titleHits };
  })
    // Require a real overlap with the approved question, not a single loose token hit.
    .filter((row) => row.score >= 4 && row.titleHits >= 1)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit);
}

function greetingReply() {
  const intro = ENTRIES.find((e) => /what is ciaonest/i.test(e.question)) || ENTRIES[0];
  return {
    answer: `Hi — I'm the CiaoNest help assistant. ${intro.answer} Ask me about search, listings, accounts, landlords, or support.`,
    grounded: true,
    sources: [{ id: intro.id, question: intro.question }],
  };
}

const CHAT_SCHEMA = {
  type: 'OBJECT',
  properties: {
    answer: { type: 'STRING' },
    grounded: { type: 'BOOLEAN' },
  },
  required: ['answer', 'grounded'],
};

const SYSTEM = [
  'You are the CiaoNest website help assistant.',
  'Use ONLY the approved Q&A passages below. Do not use general world knowledge.',
  'If the passages clearly answer the user question, set grounded=true and rewrite a short friendly answer from those passages only.',
  'If the passages do not clearly answer the question, set grounded=false and answer exactly: I don\'t have that information in CiaoNest\'s approved help content.',
  'Prefer Pakistani terms: room, hostel, flat, apartment, shared room, shared floor, place to stay, property.',
  'Never invent listings, prices, amenities, availability, landlords, or safety guarantees.',
  'Never guarantee a successful rental, landlord behavior, or personal safety.',
  'CiaoNest does not own the listed properties — it connects users with landlords.',
  'For fraud, harassment, or safety concerns, direct users to the human CiaoNest team.',
  'Support: WhatsApp/phone +92 329 3444576, info@ciaonest.com, support@ciaonest.com.',
  'Do not mention PDFs or documents.',
  'Keep grounded answers under 110 words.',
].join('\n');

function fromPassages(matches) {
  const sources = matches.slice(0, 4).map((m) => ({
    id: m.entry.id,
    question: m.entry.question,
  }));
  return {
    answer: matches[0].entry.answer,
    grounded: true,
    sources,
  };
}

const unknownReply = () => ({
  answer: UNKNOWN_REPLY,
  grounded: false,
  sources: [],
});

const ChatService = {
  knowledgeCount() {
    return ENTRIES.length;
  },

  async reply(message, history = []) {
    const trimmed = String(message || '').trim();
    if (GREETINGS.test(trimmed)) {
      return greetingReply();
    }

    const matches = retrieve(trimmed);
    if (!matches.length) {
      return unknownReply();
    }

    if (!isGeminiConfigured()) {
      return fromPassages(matches);
    }

    try {
      const historyText = (history || [])
        .slice(-6)
        .map((h) => `${h.role}: ${h.content}`)
        .join('\n');
      const passageText = matches
        .map((m, i) => `Q${i + 1}: ${m.entry.question}\nA${i + 1}: ${m.entry.answer}`)
        .join('\n\n');
      const userPrompt = [
        'Approved passages:',
        passageText,
        historyText ? `\nRecent chat:\n${historyText}` : '',
        `\nCurrent question:\n${trimmed}`,
      ].join('\n');

      const raw = await generateJson(SYSTEM, userPrompt, CHAT_SCHEMA, 0.1);
      const rewritten = String(raw?.answer || '').trim();
      if (raw?.grounded === false) {
        return unknownReply();
      }
      if (rewritten && raw?.grounded !== false) {
        return {
          answer: rewritten.slice(0, 1200),
          grounded: true,
          sources: matches.slice(0, 4).map((m) => ({
            id: m.entry.id,
            question: m.entry.question,
          })),
        };
      }
      return fromPassages(matches);
    } catch (err) {
      logger.warn({ err: err.message }, 'Chat AI failed — using top passage');
      return fromPassages(matches);
    }
  },
};

module.exports = ChatService;
