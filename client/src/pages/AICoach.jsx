import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  Database,
  Dumbbell,
  Flame,
  Info,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  Trophy,
  UserRound,
  Zap,
} from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import { aiApi } from '../api/endpoints';
import { apiError } from '../api';
import { useAuth } from '../context/AuthContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { formatDate, formatNumber } from '../utils/format';

const MAX_MESSAGE = 1000;
const HISTORY_LIMIT = 8;

const PROVIDER_META = {
  groq: { label: 'Groq', color: '#c8f751', hint: 'Primary provider' },
  openrouter: { label: 'OpenRouter', color: '#a78bfa', hint: 'Secondary provider' },
  rules: { label: 'Rule engine', color: '#3de1b0', hint: 'Built-in fallback' },
};

function progressPct(value, total) {
  if (!total) return 0;
  return Math.max(0, Math.min(100, Math.round((Number(value) / Number(total)) * 100)));
}

function RichText({ text }) {
  const blocks = useMemo(() => {
    const out = [];
    let bullets = null;
    String(text || '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .forEach((line) => {
        const match = line.match(/^[-•*]\s+(.*)$/);
        if (match) {
          if (!bullets) {
            bullets = [];
            out.push({ type: 'list', items: bullets });
          }
          bullets.push(match[1]);
        } else {
          bullets = null;
          out.push({ type: 'p', text: line });
        }
      });
    return out;
  }, [text]);

  return (
    <div className="space-y-2">
      {blocks.map((block, index) =>
        block.type === 'list' ? (
          <ul key={index} className="space-y-1.5">
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex} className="flex items-start gap-2">
                <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p key={index}>{block.text}</p>
        )
      )}
    </div>
  );
}

function TypingBubble() {
  return (
    <div className="flex items-start gap-2.5" aria-label="PulseFit Coach is typing">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-[#06110b]">
        <Sparkles className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="rounded-2xl rounded-tl-md border border-line bg-elevated px-4 py-3">
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((dot) => (
            <span
              key={dot}
              className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand"
              style={{ animationDelay: `${dot * 0.15}s` }}
            />
          ))}
          <span className="ml-2 text-[11px] font-medium text-muted">Reading your latest logs…</span>
        </div>
      </div>
    </div>
  );
}

function ProviderPill({ provider, providerLabel, model, latencyMs }) {
  if (!provider) return null;
  const meta = PROVIDER_META[provider] || PROVIDER_META.rules;
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] text-muted">
      <span
        className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold"
        style={{ backgroundColor: `${meta.color}1a`, color: meta.color, border: `1px solid ${meta.color}33` }}
        title={meta.hint}
      >
        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.color }} />
        {providerLabel || meta.label}
      </span>
      {provider === 'rules' && <span className="text-[10px] text-muted">fallback active</span>}
      {model && provider !== 'rules' && <span className="hidden font-mono text-[10px] text-muted/80 sm:inline">{model}</span>}
      {typeof latencyMs === 'number' && (
        <span className="ml-auto shrink-0 tabular-nums">
          {latencyMs >= 1000 ? `${(latencyMs / 1000).toFixed(1)}s` : `${latencyMs} ms`}
        </span>
      )}
    </div>
  );
}

function SourceChips({ sources = [] }) {
  if (!sources.length) return null;
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      <span className="inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wide text-muted/80">
        <BookOpen className="h-3 w-3" aria-hidden="true" /> Sources
      </span>
      {sources.map((source) => (
        <span
          key={source.id}
          className="max-w-full truncate rounded-full border border-line bg-surface px-2 py-0.5 text-[10px] text-muted"
          title={`${source.title} · relevance ${source.score}`}
        >
          {source.title}
        </span>
      ))}
    </div>
  );
}

function SnapshotBar({ label, value, target, unit, color, remainingText }) {
  const pct = progressPct(value, target);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="font-medium text-ink">{label}</span>
        <span className="tabular-nums text-muted">
          <span className="font-semibold text-ink">{formatNumber(value)}</span> / {formatNumber(target)} {unit}
        </span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
      {remainingText && <p className="mt-1 text-[10px] text-muted">{remainingText}</p>}
    </div>
  );
}

function CoachSkeleton() {
  return (
    <div className="space-y-5" aria-hidden="true">
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="card flex h-[60vh] min-h-[440px] flex-col p-5">
          <div className="skeleton h-11 w-52" />
          <div className="mt-6 flex-1 space-y-4">
            <div className="skeleton h-20 w-2/3" />
            <div className="skeleton ml-auto h-14 w-1/2" />
            <div className="skeleton h-28 w-3/4" />
          </div>
          <div className="skeleton h-14 w-full" />
        </div>
        <div className="space-y-4">
          <div className="skeleton h-72 w-full rounded-2xl" />
          <div className="skeleton h-40 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

export default function AICoach() {
  usePageTitle('AI Coach');
  const { user } = useAuth();
  const [status, setStatus] = useState(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [statusError, setStatusError] = useState('');
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState('');
  const [retryPayload, setRetryPayload] = useState(null);

  const idRef = useRef(0);
  const scrollRef = useRef(null);
  const textareaRef = useRef(null);
  const nextId = () => {
    idRef.current += 1;
    return `msg-${idRef.current}`;
  };

  const loadStatus = useCallback(async () => {
    setStatusLoading(true);
    setStatusError('');
    try {
      const { data: res } = await aiApi.status();
      const data = res.data;
      setStatus(data);
      setMessages((current) =>
        current.length
          ? current
          : [
              {
                id: 'greeting',
                role: 'assistant',
                content: data.greeting,
                provider: null,
                isGreeting: true,
              },
            ]
      );
    } catch (err) {
      setStatusError(apiError(err, 'Could not load your coach.'));
    } finally {
      setStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollTo({ top: node.scrollHeight, behavior: 'smooth' });
  }, [messages, sending]);

  useEffect(() => {
    const node = textareaRef.current;
    if (!node) return;
    node.style.height = 'auto';
    node.style.height = `${Math.min(node.scrollHeight, 140)}px`;
  }, [input]);

  const suggestions = status?.suggestedPrompts || [];
  const showSuggestions = messages.length <= 1 && !sending;
  const snapshot = status?.snapshot;

  const buildHistory = (list) =>
    list
      .filter((message) => !message.isGreeting && ['user', 'assistant'].includes(message.role))
      .slice(-HISTORY_LIMIT)
      .map((message) => ({ role: message.role, content: message.content }));

  const requestCoach = useCallback(
    async ({ text, history, replay = false }) => {
      setSending(true);
      setChatError('');
      setRetryPayload(null);
      try {
        const { data: res } = await aiApi.chat({ message: text, history });
        const data = res.data;
        setMessages((current) => [
          ...current,
          {
            id: nextId(),
            role: 'assistant',
            content: data.reply,
            provider: data.provider,
            providerLabel: data.providerLabel,
            model: data.model,
            latencyMs: data.latencyMs,
            sources: data.sources || [],
          },
        ]);
        // Keep the sidebar numbers current after each answer.
        loadStatus();
      } catch (err) {
        setChatError(apiError(err, 'The coach could not answer just now. Please try again.'));
        setRetryPayload({ text, history, replay });
      } finally {
        setSending(false);
      }
    },
    [loadStatus]
  );

  const sendMessage = useCallback(
    (rawText) => {
      const text = String(rawText ?? input).trim();
      if (!text || sending) return;
      if (text.length > MAX_MESSAGE) return;
      const history = buildHistory(messages);
      const userMessage = { id: nextId(), role: 'user', content: text };
      setMessages((current) => [...current, userMessage]);
      setInput('');
      requestCoach({ text, history });
    },
    [input, messages, requestCoach, sending]
  );

  const retry = () => {
    if (!retryPayload || sending) return;
    requestCoach(retryPayload);
  };

  const clearChat = () => {
    if (sending) return;
    setMessages(
      status
        ? [{ id: 'greeting', role: 'assistant', content: status.greeting, provider: null, isGreeting: true }]
        : []
    );
    setChatError('');
    setRetryPayload(null);
    setInput('');
  };

  const onKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  const providerChain = status?.providers || [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="PulseFit Coach · by Team Rylen"
        title="AI Coach"
        description="Short, precise answers built from your live PulseFit data and a curated evidence library."
        actions={
          <>
            <Button variant="secondary" icon={RefreshCw} onClick={loadStatus} disabled={statusLoading} className="hidden sm:inline-flex">
              Refresh
            </Button>
            <Button variant="secondary" icon={Trash2} onClick={clearChat} disabled={sending || messages.length <= 1}>
              New chat
            </Button>
          </>
        }
      />

      {statusLoading && !status ? (
        <CoachSkeleton />
      ) : statusError && !status ? (
        <div className="card card-pad flex flex-col items-center gap-4 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-400">
            <RefreshCw className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display font-semibold text-ink">We couldn’t load your coach</p>
            <p className="mt-1 text-sm text-muted">{statusError}</p>
          </div>
          <Button onClick={loadStatus} icon={RefreshCw}>Try again</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
          {/* Chat column */}
          <section className="card flex min-h-[560px] flex-col overflow-hidden" aria-label="Chat with PulseFit Coach">
            <header className="flex items-center gap-3 border-b border-line bg-elevated/60 px-4 py-3.5 sm:px-5">
              <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-[#06110b]">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-surface bg-brand" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-ink">PulseFit Coach</p>
                <p className="truncate text-[11px] text-muted">
                  Live context · {status.knowledge.documents} evidence guides · Groq → OpenRouter → rules
                </p>
              </div>
              <div className="ml-auto hidden items-center gap-2 sm:flex">
                <Badge color="#c8f751" dot>Online</Badge>
              </div>
            </header>

            <div
              ref={scrollRef}
              className="flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-5"
              style={{ minHeight: 380, maxHeight: 'min(62vh, 640px)' }}
              role="log"
              aria-live="polite"
              aria-relevant="additions"
            >
              <AnimatePresence initial={false}>
                {messages.map((message) =>
                  message.role === 'user' ? (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-start justify-end gap-2.5"
                    >
                      <div className="max-w-[85%] rounded-2xl rounded-tr-md bg-brand px-4 py-2.5 text-sm leading-relaxed text-[#0a0f0b] shadow-glow-sm">
                        <p className="whitespace-pre-wrap break-words font-medium">{message.content}</p>
                      </div>
                      <Avatar src={user?.avatar} name={user?.name || 'You'} size="xs" className="mt-0.5 hidden sm:inline-flex" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-start gap-2.5"
                    >
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-[#06110b]">
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 max-w-[88%]">
                        <div className="rounded-2xl rounded-tl-md border border-line bg-elevated px-4 py-3 text-sm leading-relaxed text-ink">
                          <RichText text={message.content} />
                        </div>
                        {!message.isGreeting && (
                          <div className="px-1">
                            <ProviderPill
                              provider={message.provider}
                              providerLabel={message.providerLabel}
                              model={message.model}
                              latencyMs={message.latencyMs}
                            />
                            <SourceChips sources={message.sources} />
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )
                )}
              </AnimatePresence>

              {sending && <TypingBubble />}

              {showSuggestions && suggestions.length > 0 && (
                <div className="rounded-2xl border border-dashed border-line bg-surface/60 p-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                    <Zap className="h-3.5 w-3.5 text-brand" aria-hidden="true" /> Suggested for you
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {suggestions.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => sendMessage(prompt)}
                        disabled={sending}
                        className="chip max-w-full text-left hover:border-brand/40 hover:text-ink disabled:opacity-50"
                      >
                        <Sparkles className="h-3 w-3 shrink-0 text-brand" aria-hidden="true" />
                        <span className="truncate">{prompt}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

            </div>

            {chatError && (
              <div className="mx-4 mb-2 flex flex-col gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300 sm:mx-5 sm:flex-row sm:items-center sm:justify-between">
                <span className="flex items-start gap-2">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {chatError}
                </span>
                {retryPayload && (
                  <Button size="sm" variant="secondary" icon={RotateCcw} onClick={retry} disabled={sending} className="shrink-0">
                    Retry
                  </Button>
                )}
              </div>
            )}

            <form
              onSubmit={(event) => {
                event.preventDefault();
                sendMessage();
              }}
              className="border-t border-line bg-surface p-3 sm:p-4"
            >
              <div className="flex items-end gap-2 rounded-2xl border border-line bg-elevated p-2 transition focus-within:border-brand/50 focus-within:ring-2 focus-within:ring-brand/15">
                <label htmlFor="coach-message" className="sr-only">
                  Message PulseFit Coach
                </label>
                <textarea
                  id="coach-message"
                  ref={textareaRef}
                  rows={1}
                  value={input}
                  onChange={(event) => setInput(event.target.value.slice(0, MAX_MESSAGE))}
                  onKeyDown={onKeyDown}
                  placeholder="Ask about a workout, meal, recovery or your progress…"
                  className="max-h-[140px] min-h-[40px] flex-1 resize-none bg-transparent px-2.5 py-2 text-sm text-ink placeholder:text-muted focus:outline-none"
                  disabled={sending}
                  aria-label="Message PulseFit Coach"
                />
                <Button
                  type="submit"
                  icon={Send}
                  disabled={sending || !input.trim()}
                  loading={sending}
                  className="shrink-0"
                >
                  <span className="hidden sm:inline">Send</span>
                </Button>
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 text-[10px] text-muted">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-aqua" aria-hidden="true" />
                  General fitness guidance, not medical advice. Chats are not stored in the database.
                </span>
                <span className={`tabular-nums ${input.length > 850 ? 'text-ember' : 'text-muted/70'}`}>
                  {input.length}/{MAX_MESSAGE} · Enter to send
                </span>
              </div>
            </form>
          </section>

          {/* Sidebar */}
          <aside className="space-y-4">
            <section className="card card-pad">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/10 text-brand">
                    <UserRound className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="section-title text-base">Your coaching snapshot</h2>
                    <p className="text-[11px] text-muted">Live from your PulseFit logs</p>
                  </div>
                </div>
                <Badge color="#c8f751" dot>Live</Badge>
              </div>

              {snapshot && (
                <div className="mt-5 space-y-4">
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { icon: Flame, label: 'Streak', value: `${snapshot.streak}d`, color: '#fb923c' },
                      { icon: Dumbbell, label: 'This week', value: `${snapshot.weekSessions}`, sub: 'sessions', color: '#c8f751' },
                      { icon: Trophy, label: 'Goal focus', value: snapshot.goalCount ? `${snapshot.goalCount}` : '0', sub: snapshot.goalCount === 1 ? 'active goal' : 'active goals', color: '#a78bfa' },
                    ].map((item) => (
                      <div key={item.label} className="rounded-xl border border-line bg-elevated p-2.5">
                        <item.icon className="h-3.5 w-3.5" style={{ color: item.color }} aria-hidden="true" />
                        <p className="mt-2 font-display text-base font-bold leading-none text-ink">{item.value}</p>
                        <p className="mt-1 text-[9px] uppercase tracking-wide text-muted">{item.sub || item.label}</p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3.5 border-t border-line pt-4">
                    <SnapshotBar
                      label="Calories"
                      value={snapshot.calories.today}
                      target={snapshot.calories.target}
                      unit="kcal"
                      color="#fb923c"
                      remainingText={
                        snapshot.calories.remaining >= 0
                          ? `${formatNumber(snapshot.calories.remaining)} kcal remaining today`
                          : `${formatNumber(Math.abs(snapshot.calories.remaining))} kcal over target today`
                      }
                    />
                    <SnapshotBar
                      label="Protein"
                      value={snapshot.protein.today}
                      target={snapshot.protein.target}
                      unit="g"
                      color="#c8f751"
                      remainingText={
                        snapshot.protein.remaining > 0
                          ? `${snapshot.protein.remaining} g left to reach your target`
                          : 'Protein target reached'
                      }
                    />
                    <SnapshotBar
                      label="Hydration"
                      value={(snapshot.water.todayMl / 1000).toFixed(1)}
                      target={(snapshot.water.targetMl / 1000).toFixed(1)}
                      unit="L"
                      color="#38bdf8"
                      remainingText={
                        snapshot.water.remainingMl > 0
                          ? `${(snapshot.water.remainingMl / 1000).toFixed(1)} L left today`
                          : 'Hydration target reached'
                      }
                    />
                  </div>

                  <div className="space-y-2.5 border-t border-line pt-4">
                    <Link to="/progress" className="flex items-center gap-3 rounded-xl border border-line bg-elevated p-3 transition hover:border-brand/30">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-aqua/10 text-aqua">
                        <TrendingUp className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] uppercase tracking-wide text-muted">Weight trend</p>
                        <p className="truncate text-sm font-semibold text-ink">
                          {snapshot.weight.latestKg !== null
                            ? `${snapshot.weight.latestKg} kg`
                            : 'No check-in yet'}
                          {snapshot.weight.latestKg !== null && snapshot.weight.change30d !== null && (
                            <span className="ml-1.5 text-[11px] font-medium text-muted">
                              {snapshot.weight.change30d > 0 ? '+' : ''}
                              {snapshot.weight.change30d} kg / 30d
                            </span>
                          )}
                        </p>
                      </div>
                    </Link>

                    {snapshot.recentWorkout && (
                      <Link to="/workouts" className="flex items-center gap-3 rounded-xl border border-line bg-elevated p-3 transition hover:border-brand/30">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
                          <Dumbbell className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] uppercase tracking-wide text-muted">Last workout</p>
                          <p className="truncate text-sm font-semibold text-ink">{snapshot.recentWorkout.title}</p>
                          <p className="truncate text-[10px] text-muted">
                            {formatDate(snapshot.recentWorkout.date, 'MMM d')} · {snapshot.recentWorkout.durationMin} min ·{' '}
                            {snapshot.recentWorkout.category}
                          </p>
                        </div>
                      </Link>
                    )}

                    {snapshot.topGoal ? (
                      <Link to="/goals" className="flex items-center gap-3 rounded-xl border border-line bg-elevated p-3 transition hover:border-brand/30">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet/10 text-violet">
                          <Target className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-[10px] uppercase tracking-wide text-muted">Top goal</p>
                            <span className="text-[10px] font-semibold text-brand">{snapshot.topGoal.progressPct}%</span>
                          </div>
                          <p className="truncate text-sm font-semibold text-ink">{snapshot.topGoal.title}</p>
                          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-surface">
                            <div className="h-full rounded-full bg-brand-gradient" style={{ width: `${snapshot.topGoal.progressPct}%` }} />
                          </div>
                        </div>
                      </Link>
                    ) : (
                      <Link to="/goals?new=1" className="flex items-center gap-2 rounded-xl border border-dashed border-line px-3 py-2.5 text-xs text-muted transition hover:border-brand/40 hover:text-ink">
                        <Target className="h-3.5 w-3.5" aria-hidden="true" /> No active goal — set one to get sharper coaching
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </section>

            <section className="card card-pad">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet/10 text-violet">
                  <Zap className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="section-title text-base">Try asking</h2>
                  <p className="text-[11px] text-muted">Personalised from your snapshot</p>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                {suggestions.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    disabled={sending}
                    className="group flex w-full items-start justify-between gap-2 rounded-xl border border-line bg-elevated px-3 py-2.5 text-left text-xs font-medium text-ink transition hover:border-brand/40 hover:bg-surface disabled:opacity-50"
                  >
                    <span>{prompt}</span>
                    <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </section>

            <section className="card card-pad">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-aqua/10 text-aqua">
                  <BrainCircuit className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="section-title text-base">How the coach works</h2>
                  <p className="text-[11px] text-muted">Personalised, grounded and resilient</p>
                </div>
              </div>

              <ol className="mt-4 space-y-3">
                <li className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
                    <Database className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-ink">1 · Live context</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                      Your targets, streak, recent sessions, 7-day nutrition and hydration, weight trend and goals are summarised for every question.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet/10 text-violet">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-ink">2 · Curated evidence</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                      BM25 search retrieves the most relevant passages from {status.knowledge.documents} hand-written guides across product, training, nutrition, recovery, safety and mindset.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-aqua/10 text-aqua">
                    <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-ink">3 · Provider chain</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                      Groq answers first, OpenRouter is tried next, and the built-in rule engine replies if both are unavailable.
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {providerChain.map((provider, index) => (
                        <span
                          key={provider.id}
                          className="inline-flex items-center gap-1 rounded-full border border-line bg-elevated px-2 py-0.5 text-[10px] text-muted"
                          title={provider.configured ? 'Configured' : 'Not configured'}
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: provider.configured ? PROVIDER_META[provider.id]?.color || '#c8f751' : '#6b7280' }}
                          />
                          {index + 1}. {provider.shortLabel}
                        </span>
                      ))}
                    </div>
                  </div>
                </li>
              </ol>

              <p className="mt-4 rounded-xl border border-line bg-elevated px-3 py-2.5 text-[10px] leading-relaxed text-muted">
                <ShieldCheck className="mr-1 inline h-3 w-3 text-aqua" aria-hidden="true" />
                Stateless by design: chats are not saved in PulseFit’s database, and only a compact summary of your own logs,
                the retrieved guides and your message are sent to the selected provider. Not medical advice.
              </p>
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}
