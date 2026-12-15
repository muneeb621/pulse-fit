'use strict';

const config = require('../config/env');
const {
  buildUserContext,
  buildSnapshot,
  buildSuggestedPrompts,
  buildGreeting,
} = require('./context');
const { retrieveKnowledge, getKnowledgeStats } = require('./knowledge');
const { buildSystemPrompt } = require('./prompts');
const { answerWithRules } = require('./ruleEngine');
const { runProviderChain, getProviderInfo, cleanReply, PROVIDER_LABELS } = require('./providers');

/** Keep only well-formed user/assistant turns, trimmed and bounded. */
function sanitizeHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .filter((item) => item && ['user', 'assistant'].includes(item.role) && typeof item.content === 'string')
    .map((item) => ({ role: item.role, content: item.content.trim().slice(0, 1500) }))
    .filter((item) => item.content.length > 0)
    .slice(-config.ai.maxHistory);
}

function pickSources(retrieved) {
  return retrieved
    .filter((item) => item.score >= 1)
    .slice(0, 3)
    .map((item) => ({ id: item.id, title: item.title, category: item.category, score: item.score }));
}

/** GET /api/ai/status payload — personalized, but no provider keys or raw context. */
async function getCoachStatus(user) {
  const context = await buildUserContext(user);
  const providers = getProviderInfo();
  const active = providers.find((provider) => provider.configured && provider.id !== 'rules') ||
    providers.find((provider) => provider.id === 'rules');

  return {
    coach: 'PulseFit Coach',
    team: 'Team Rylen',
    activeProvider: active.id,
    activeProviderLabel: active.label,
    providers,
    knowledge: getKnowledgeStats(),
    greeting: buildGreeting(context),
    suggestedPrompts: buildSuggestedPrompts(context),
    snapshot: buildSnapshot(context),
    limits: {
      maxMessageChars: 1000,
      maxHistory: config.ai.maxHistory,
      disclaimer: 'General fitness guidance, not medical advice.',
    },
  };
}

/**
 * POST /api/ai/chat — stateless chat. Builds the member's live context,
 * retrieves curated knowledge, then tries Groq → OpenRouter → rule engine.
 */
async function chatWithCoach({ user, message, history = [] }) {
  const started = Date.now();
  const cleanMessage = String(message || '').trim();
  const safeHistory = sanitizeHistory(history);

  const context = await buildUserContext(user);
  const retrieved = retrieveKnowledge(cleanMessage, { limit: 3 });
  const sources = pickSources(retrieved);

  const messages = [
    { role: 'system', content: buildSystemPrompt(context, retrieved) },
    ...safeHistory,
    { role: 'user', content: cleanMessage },
  ];

  let chainResult = { reply: null, attempts: [] };
  try {
    chainResult = await runProviderChain({ messages });
  } catch (err) {
    // runProviderChain should never throw; guard anyway so chat never 500s here.
    chainResult = { reply: null, attempts: [{ provider: 'groq', ok: false, error: 'chain error' }] };
  }

  let reply;
  let provider;
  let providerLabel;
  let model;

  if (chainResult.reply) {
    reply = chainResult.reply;
    provider = chainResult.provider;
    providerLabel = chainResult.providerLabel;
    model = chainResult.model;
  } else {
    reply =
      cleanReply(answerWithRules({ message: cleanMessage, context }), 1600) ||
      'I could not generate an answer just now. Please try again in a moment.';
    provider = 'rules';
    providerLabel = PROVIDER_LABELS.rules;
    model = 'pulsefit-rules-v1';
  }

  return {
    reply,
    provider,
    providerLabel,
    model,
    latencyMs: Date.now() - started,
    sources,
    historyUsed: safeHistory.length,
    attempts: chainResult.attempts.map((attempt) => ({
      provider: attempt.provider,
      ok: Boolean(attempt.ok),
    })),
    contextDate: context.todayKey,
  };
}

module.exports = { getCoachStatus, chatWithCoach, sanitizeHistory, pickSources };
