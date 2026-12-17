'use strict';

const config = require('../config/env');
const logger = require('../config/logger');

const PROVIDER_LABELS = {
  groq: 'Groq',
  openrouter: 'OpenRouter',
  rules: 'PulseFit rule engine',
};

/** Clean an LLM reply: strip wrappers, keep concise plain text, cap length. */
function cleanReply(raw, maxChars = 1800) {
  let text = String(raw || '')
    .replace(/\r\n/g, '\n')
    .replace(/[\u00a0\u202f]/g, ' ')
    .replace(/^```[a-zA-Z]*\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  text = text.replace(/^(PulseFit Coach|Coach|AI Coach)\s*:\s*/i, '');
  text = text.replace(/^#{1,6}\s+/gm, '');
  text = text.replace(/\*\*(.+?)\*\*/g, '$1').replace(/__(.+?)__/g, '$1');
  text = text.replace(/^\s*[•●▪◦]\s*/gm, '- ').replace(/^[ \t]+/gm, '');
  text = text.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  if (text.length > maxChars) {
    text = `${text.slice(0, maxChars - 1).replace(/\s+\S*$/, '')}…`;
  }
  return text;
}

function extractContent(payload) {
  const message = payload?.choices?.[0]?.message;
  let content = message?.content;
  if (Array.isArray(content)) {
    content = content.map((part) => (typeof part === 'string' ? part : part?.text || '')).join('');
  }
  return typeof content === 'string' ? content : '';
}

async function postJson(url, { headers, body, timeoutMs }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const raw = await response.text();
    let json = null;
    try {
      json = raw ? JSON.parse(raw) : null;
    } catch (_err) {
      /* non-JSON error body */
    }
    if (!response.ok) {
      const detail =
        json?.error?.message || json?.message || raw.slice(0, 160) || `HTTP ${response.status}`;
      const error = new Error(`HTTP ${response.status}: ${String(detail).slice(0, 180)}`);
      error.status = response.status;
      throw error;
    }
    return json;
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new Error(`Timed out after ${timeoutMs} ms`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

/** Primary provider: Groq (OpenAI-compatible Chat Completions). */
async function callGroq(messages) {
  const { apiKey, baseUrl, model, timeoutMs, reasoningEffort } = config.ai.groq;
  if (!apiKey) throw new Error('Groq API key not configured');

  const body = {
    model,
    messages,
    temperature: 0.4,
    max_tokens: config.ai.maxOutputTokens,
    top_p: 0.9,
    stream: false,
  };
  if (reasoningEffort && /gpt-oss/i.test(model)) {
    body.reasoning_effort = reasoningEffort;
  }

  const json = await postJson(`${baseUrl}/chat/completions`, {
    headers: { Authorization: `Bearer ${apiKey}` },
    body,
    timeoutMs,
  });
  const content = cleanReply(extractContent(json));
  if (!content) throw new Error('Groq returned an empty response');
  return { content, provider: 'groq', model: json?.model || model, usage: json?.usage || null };
}

/** Secondary provider: OpenRouter, trying each configured free model in order. */
async function callOpenRouter(messages) {
  const { apiKey, baseUrl, models, timeoutMs, siteUrl, siteName } = config.ai.openrouter;
  if (!apiKey) throw new Error('OpenRouter API key not configured');

  const errors = [];
  for (const model of models) {
    try {
      const json = await postJson(`${baseUrl}/chat/completions`, {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'HTTP-Referer': siteUrl,
          'X-Title': siteName,
        },
        body: {
          model,
          messages,
          temperature: 0.4,
          max_tokens: config.ai.maxOutputTokens,
          top_p: 0.9,
          stream: false,
        },
        timeoutMs,
      });
      const content = cleanReply(extractContent(json));
      if (!content) throw new Error('empty response');
      return { content, provider: 'openrouter', model: json?.model || model, usage: json?.usage || null };
    } catch (err) {
      errors.push(`${model}: ${String(err?.message || 'failed').slice(0, 120)}`);
      logger.warn(`OpenRouter model ${model} unavailable: ${String(err?.message || '').slice(0, 160)}`);
    }
  }
  throw new Error(`OpenRouter failed (${errors.join('; ')})`);
}

/**
 * Run the LLM provider chain in order. Returns the first usable reply, or
 * `{ reply: null, attempts }` when every provider fails so the caller can
 * fall back to the built-in rule engine.
 */
async function runProviderChain({ messages, order = ['groq', 'openrouter'] }) {
  const started = Date.now();
  const attempts = [];

  for (const providerId of order) {
    if (providerId === 'rules') continue;
    try {
      const result = providerId === 'groq' ? await callGroq(messages) : await callOpenRouter(messages);
      attempts.push({ provider: providerId, ok: true, model: result.model });
      return {
        reply: result.content,
        provider: providerId,
        providerLabel: PROVIDER_LABELS[providerId] || providerId,
        model: result.model,
        latencyMs: Date.now() - started,
        attempts,
      };
    } catch (err) {
      const message = String(err?.message || 'failed').slice(0, 180);
      attempts.push({ provider: providerId, ok: false, error: message });
      logger.warn(`AI provider ${providerId} unavailable: ${message}`);
    }
  }

  return { reply: null, provider: null, attempts, latencyMs: Date.now() - started };
}

/** Client-safe provider metadata (never includes keys). */
function getProviderInfo() {
  const { groq, openrouter } = config.ai;
  return [
    {
      id: 'groq',
      label: `Groq · ${groq.model}`,
      shortLabel: PROVIDER_LABELS.groq,
      configured: Boolean(groq.apiKey),
    },
    {
      id: 'openrouter',
      label: `OpenRouter · ${openrouter.models[0]}`,
      shortLabel: PROVIDER_LABELS.openrouter,
      configured: Boolean(openrouter.apiKey),
      models: openrouter.models,
    },
    {
      id: 'rules',
      label: 'PulseFit rule engine',
      shortLabel: PROVIDER_LABELS.rules,
      configured: true,
    },
  ];
}

module.exports = {
  PROVIDER_LABELS,
  cleanReply,
  extractContent,
  callGroq,
  callOpenRouter,
  runProviderChain,
  getProviderInfo,
};
