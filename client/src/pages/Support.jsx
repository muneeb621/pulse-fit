import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  CheckCircle2,
  ChevronRight,
  Clock,
  LifeBuoy,
  Loader2,
  Mail,
  MessageCircle,
  MessageSquare,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { Input, Select, Textarea } from '../components/ui/Input';
import { feedbackApi } from '../api/endpoints';
import { apiError, fieldErrors } from '../api';
import { useAuth } from '../context/AuthContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { formatDate, formatRelative } from '../utils/format';

const CATEGORIES = [
  { value: 'general', label: 'General question' },
  { value: 'bug', label: 'Something is broken' },
  { value: 'feature', label: 'Feature request' },
  { value: 'account', label: 'Account & billing' },
  { value: 'support', label: 'Technical support' },
];

const STATUS_META = {
  open: { label: 'Open', color: '#fb923c' },
  in_progress: { label: 'In progress', color: '#38bdf8' },
  resolved: { label: 'Resolved', color: '#3de1b0' },
};

const FAQS = [
  {
    q: 'How do I log a workout?',
    a: 'Tap “Log workout” in the top bar or the Workouts page. Add a title, category and exercises with sets, reps and weight. Your dashboard, streak and analytics update immediately.',
  },
  {
    q: 'Why are my calorie targets different from another app?',
    a: 'PulseFit uses the Mifflin-St Jeor equation with your body stats, activity level and goal, then adjusts for muscle gain or fat loss. Update your profile in Settings to recalculate.',
  },
  {
    q: 'Can I change the units or theme?',
    a: 'Yes. Go to Settings → Preferences to switch between metric and imperial and choose dark, light or system theme.',
  },
  {
    q: 'Who can see my data?',
    a: 'Your workouts, nutrition and measurements are always private. You control whether your profile and body progress are visible in Settings → Privacy.',
  },
  {
    q: 'How do I export or delete my data?',
    a: 'Settings → Data & account lets you download a full JSON export or permanently delete your account. CSV and PDF reports are available on the Reports page.',
  },
  {
    q: 'How does the AI Coach work?',
    a: 'Open AI Coach from the sidebar. It answers using your live targets, streak, recent workouts, 7-day nutrition and hydration, weight trend and active goals, plus relevant passages from a curated evidence library. Requests try Groq first, then OpenRouter, then the built-in rule engine. It offers general guidance, not medical advice.',
  },
  {
    q: 'How do I contact Team Rylen?',
    a: 'Message the team on WhatsApp at +92 317 0236726, email support@pulsefit.app, or send a ticket using the form on this page. Tickets and replies appear under “Your tickets”.',
  },
];

export default function Support() {
  usePageTitle('Support');
  const { user } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', category: 'general', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [errors, setErrors] = useState({});
  const [tickets, setTickets] = useState([]);
  const [loadingTickets, setLoadingTickets] = useState(true);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    if (!user) return;
    setForm((current) => ({ ...current, name: current.name || user.name || '', email: current.email || user.email || '' }));
  }, [user]);

  const loadTickets = useCallback(async () => {
    setLoadingTickets(true);
    try {
      const { data } = await feedbackApi.mine();
      setTickets(data.data.items);
    } catch (_err) {
      /* silent */
    } finally {
      setLoadingTickets(false);
    }
  }, []);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const setField = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const onSubmit = async (event) => {
    event.preventDefault();
    setErrors({});
    setSending(true);
    try {
      await feedbackApi.create({
        name: form.name.trim(),
        email: form.email.trim(),
        category: form.category,
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      toast.success('Message sent. We will be in touch.');
      setForm((current) => ({ ...current, subject: '', message: '' }));
      loadTickets();
    } catch (err) {
      const message = apiError(err, 'Could not send your message.');
      setErrors(fieldErrors(err));
      toast.error(message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="We are here to help"
        title="Support"
        description="Questions, bugs or ideas — send them through and Team Rylen will read every one."
      />

      <p className="flex items-center gap-2 text-[11px] font-medium text-muted">
        <BadgeCheck className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
        PulseFit support is operated in-house by Team Rylen.
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            icon: MessageCircle,
            title: 'WhatsApp',
            body: '+92 317 0236726',
            hint: 'Fastest way to reach Team Rylen',
            color: '#4ade80',
            href: 'https://wa.me/923170236726',
            external: true,
          },
          {
            icon: Mail,
            title: 'Email us',
            body: 'support@pulsefit.app',
            hint: 'Team Rylen replies within one business day',
            color: '#c8f751',
            href: 'mailto:support@pulsefit.app',
          },
          {
            icon: MessageSquare,
            title: 'AI Coach & community',
            body: 'Ask the AI Coach or community',
            hint: 'Instant answers from your live data',
            color: '#3de1b0',
            to: '/coach',
          },
          {
            icon: ShieldCheck,
            title: 'Privacy first',
            body: 'Your data is yours',
            hint: 'Export or delete any time',
            color: '#a78bfa',
            to: '/settings',
          },
        ].map((item) => {
          const inner = (
            <>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ backgroundColor: `${item.color}18`, color: item.color }}>
                <item.icon className="h-5 w-5" />
              </span>
              <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{item.title}</p>
              <p className="mt-1 font-display text-sm font-semibold text-ink">{item.body}</p>
              <p className="mt-0.5 text-[11px] text-muted">{item.hint}</p>
            </>
          );
          if (item.href) {
            return (
              <a
                key={item.title}
                href={item.href}
                className="card card-pad card-hover block"
                {...(item.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                {inner}
              </a>
            );
          }
          return (
            <Link key={item.title} to={item.to} className="card card-pad card-hover block">
              {inner}
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.15fr_1fr]">
        <section className="card card-pad">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-brand"><LifeBuoy className="h-5 w-5" /></span>
            <div>
              <h2 className="section-title text-base">Send us a message</h2>
              <p className="text-xs text-muted">The more detail, the faster we can help.</p>
            </div>
          </div>

          <form onSubmit={onSubmit} className="mt-5 space-y-4" noValidate>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Your name" value={form.name} onChange={setField('name')} error={errors.name} required />
              <Input label="Email" type="email" value={form.email} onChange={setField('email')} error={errors.email} required />
            </div>
            <Select label="What is this about?" value={form.category} onChange={setField('category')} options={CATEGORIES} />
            <Input
              label="Subject"
              placeholder="A short summary"
              value={form.subject}
              onChange={setField('subject')}
              error={errors.subject}
              maxLength={140}
              required
            />
            <Textarea
              label="Message"
              rows={6}
              placeholder="Tell us what happened, what you expected, and anything you have already tried…"
              value={form.message}
              onChange={setField('message')}
              error={errors.message}
              maxLength={3000}
              hint={`${form.message.length}/3000 characters`}
              required
            />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-1.5 text-[11px] text-muted">
                <Sparkles className="h-3.5 w-3.5 text-brand" /> We usually reply within 24 hours.
              </p>
              <Button type="submit" loading={sending} icon={Send}>Send message</Button>
            </div>
          </form>
        </section>

        <div className="space-y-5">
          <section className="card card-pad">
            <h2 className="section-title text-base">Frequently asked</h2>
            <div className="mt-4 space-y-2">
              {FAQS.map((faq, index) => {
                const open = openFaq === index;
                return (
                  <div key={faq.q} className="overflow-hidden rounded-xl border border-line bg-elevated">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? -1 : index)}
                      className="flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left text-sm font-medium text-ink"
                      aria-expanded={open}
                    >
                      {faq.q}
                      <ChevronRight className={`h-4 w-4 shrink-0 text-muted transition ${open ? 'rotate-90' : ''}`} />
                    </button>
                    {open && <p className="border-t border-line px-3.5 py-3 text-xs leading-relaxed text-muted">{faq.a}</p>}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="card card-pad">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="section-title text-base">Your tickets</h2>
                <p className="mt-0.5 text-xs text-muted">Messages you have sent to support</p>
              </div>
              {loadingTickets && <Loader2 className="h-4 w-4 animate-spin text-brand" />}
            </div>

            {!loadingTickets && tickets.length === 0 ? (
              <EmptyState compact icon={MessageSquare} title="No tickets yet" description="Send a message and it will appear here with its status." className="mt-4 border-0" />
            ) : (
              <ul className="mt-4 space-y-2">
                {tickets.map((ticket) => {
                  const meta = STATUS_META[ticket.status] || STATUS_META.open;
                  return (
                    <li key={ticket._id} className="rounded-xl border border-line bg-elevated p-3">
                      <div className="flex items-start justify-between gap-2">
                        <p className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{ticket.subject}</p>
                        <Badge color={meta.color} dot>{meta.label}</Badge>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted">{ticket.message}</p>
                      <div className="mt-2 flex items-center gap-3 text-[10px] text-muted">
                        <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {formatRelative(ticket.createdAt)}</span>
                        <span>·</span>
                        <span className="capitalize">{ticket.category}</span>
                        {ticket.replies?.length > 0 && (
                          <>
                            <span>·</span>
                            <span className="inline-flex items-center gap-1 text-aqua"><CheckCircle2 className="h-3 w-3" /> {ticket.replies.length} {ticket.replies.length === 1 ? 'reply' : 'replies'}</span>
                          </>
                        )}
                      </div>
                      {ticket.replies?.length > 0 && (
                        <div className="mt-2 space-y-1.5 border-t border-line pt-2">
                          {ticket.replies.map((reply) => (
                            <div key={reply._id} className="rounded-lg bg-surface px-2.5 py-2">
                              <p className="text-[10px] font-semibold text-ink">{reply.name} <span className="font-normal text-muted">· {formatDate(reply.createdAt, 'MMM d')}</span></p>
                              <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{reply.message}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
