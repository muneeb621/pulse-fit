import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Bell,
  Check,
  ChevronRight,
  Dumbbell,
  FileText,
  Flame,
  HeartPulse,
  Leaf,
  LineChart,
  MessageCircle,
  Salad,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import Logo from '../components/Logo';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: Dumbbell,
    title: 'Workout tracking that sticks',
    body: 'Log sets, reps, weight and notes in seconds. Categorise, tag, favourite and watch your volume climb.',
    accent: '#c8f751',
  },
  {
    icon: Salad,
    title: 'Nutrition without the spreadsheet',
    body: 'Breakfast to snacks, calories to macros. Presets, water tracking and daily targets calculated for you.',
    accent: '#fb923c',
  },
  {
    icon: LineChart,
    title: 'Progress you can actually see',
    body: 'Weight, body measurements and performance metrics charted over time so you know what is working.',
    accent: '#3de1b0',
  },
  {
    icon: Target,
    title: 'Goals with momentum',
    body: 'Set strength, endurance or habit goals and get nudged the moment you reach a milestone.',
    accent: '#a78bfa',
  },
  {
    icon: Users,
    title: 'A community that shows up',
    body: 'Share wins, ask questions, follow people who inspire you and reply to the threads that matter.',
    accent: '#38bdf8',
  },
  {
    icon: FileText,
    title: 'Reports worth sharing',
    body: 'Export clean CSV data or a branded PDF report for your coach, physio or just your own records.',
    accent: '#f472b6',
  },
];

const STEPS = [
  { number: '01', title: 'Create your profile', body: 'Tell us your goal, activity level and units. PulseFit personalises your calorie and macro targets instantly.', icon: Sparkles },
  { number: '02', title: 'Log your day', body: 'Add workouts, meals and measurements in seconds. Quick-add presets and smart defaults keep friction low.', icon: Zap },
  { number: '03', title: 'See the bigger picture', body: 'Charts, streaks, PRs and goal progress update live so every session has context and direction.', icon: TrendingUp },
];

const TESTIMONIALS = [
  {
    quote: 'The dashboard is the first thing I open with my coffee. I can see my week in one glance and know exactly what to adjust.',
    name: 'Maya Lin',
    role: 'Yoga teacher · half-marathoner',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&q=80&auto=format&fit=crop',
  },
  {
    quote: 'I replaced three apps with PulseFit. The workout volume chart alone helped me add 15 kg to my bench in three months.',
    name: 'Jordan Blake',
    role: 'Powerlifter',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=120&q=80&auto=format&fit=crop',
  },
  {
    quote: 'Logging food used to feel like homework. The presets and water tracker made it a two-tap habit. Down 6 kg and feeling strong.',
    name: 'Sofia Reyes',
    role: 'Trail runner',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&q=80&auto=format&fit=crop',
  },
];

const BARS = [38, 62, 48, 82, 55, 94, 70];

const TEAM_PILLARS = [
  { icon: Target, title: 'Product & strategy', text: 'Roadmap, release decisions and the member experience.' },
  { icon: Zap, title: 'Engineering & AI', text: 'React client, Express API, MongoDB data and the AI Coach.' },
  { icon: ShieldCheck, title: 'Quality & support', text: 'Test suites, release checks and direct member support.' },
];

const WHATSAPP_URL = 'https://wa.me/923170236726';
const WHATSAPP_DISPLAY = '+92 317 0236726';

function HeroMockup() {
  return (
    <div className="relative mx-auto w-full max-w-[460px]">
      <div className="absolute -inset-6 rounded-[2.5rem] bg-brand/10 blur-3xl" aria-hidden="true" />
      <motion.div
        initial={{ opacity: 0, y: 24, rotate: 1.5 }}
        animate={{ opacity: 1, y: 0, rotate: 1.5 }}
        transition={{ duration: 0.7, delay: 0.15 }}
        className="card relative overflow-hidden p-5 shadow-lift"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Weekly overview</p>
            <p className="mt-1 font-display text-lg font-bold text-ink">Momentum is building</p>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/10 text-brand">
            <BarChart3 className="h-4 w-4" />
          </span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {[
            ['Sessions', '5'],
            ['Volume', '12.4t'],
            ['Streak', '12d'],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-line bg-elevated p-2.5">
              <p className="text-[9px] uppercase tracking-wider text-muted">{label}</p>
              <p className="mt-1 font-display text-base font-bold text-ink">{value}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-xl border border-line bg-elevated p-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-ink">Training load</p>
            <span className="text-[10px] font-semibold text-brand">+8.4%</span>
          </div>
          <div className="mt-3 flex h-24 items-end gap-1.5">
            {BARS.map((height, index) => (
              <div key={index} className="flex-1">
                <div
                  className="w-full rounded-t-md"
                  style={{
                    height: `${height}%`,
                    background:
                      index === BARS.length - 2
                        ? 'linear-gradient(180deg,#c8f751,#3de1b0)'
                        : 'rgba(200,247,81,0.18)',
                  }}
                />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[9px] text-muted">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => (
              <span key={`${day}-${index}`}>{day}</span>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center gap-4 rounded-xl border border-line bg-elevated p-3">
          <div
            className="relative h-16 w-16 shrink-0 rounded-full"
            style={{ background: 'conic-gradient(#c8f751 0 45%, #3de1b0 45% 72%, #a78bfa 72% 100%)' }}
          >
            <div className="absolute inset-[7px] flex flex-col items-center justify-center rounded-full bg-elevated">
              <span className="font-display text-sm font-bold text-ink">1,940</span>
              <span className="text-[8px] uppercase text-muted">kcal</span>
            </div>
          </div>
          <div className="flex-1 space-y-1.5">
            {[
              ['Protein', '142g', '#c8f751'],
              ['Carbs', '198g', '#3de1b0'],
              ['Fat', '64g', '#a78bfa'],
            ].map(([label, value, color]) => (
              <div key={label} className="flex items-center gap-2 text-[10px]">
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
                <span className="text-muted">{label}</span>
                <span className="ml-auto font-semibold text-ink">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5 }}
        className="absolute -left-4 top-24 hidden items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 shadow-lift sm:flex"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ember/10 text-ember"><Flame className="h-4 w-4" /></span>
        <div>
          <p className="text-[10px] text-muted">Current streak</p>
          <p className="text-xs font-bold text-ink">12 days</p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.7 }}
        className="absolute -right-3 bottom-20 hidden items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 shadow-lift sm:flex"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-aqua/10 text-aqua"><Check className="h-4 w-4" /></span>
        <div>
          <p className="text-[10px] text-muted">Bench goal</p>
          <p className="text-xs font-bold text-ink">88% complete</p>
        </div>
      </motion.div>
    </div>
  );
}

export default function Landing() {
  const { user } = useAuth();
  const primaryTo = user ? '/dashboard' : '/register';

  return (
    <div className="min-h-screen bg-canvas">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-line glass">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8">
          <Logo />
          <span className="hidden h-5 w-px bg-line sm:block" aria-hidden="true" />
          <span className="hidden text-[10px] font-semibold uppercase tracking-[0.16em] text-muted sm:block">
            by Team Rylen
          </span>
          <nav className="hidden items-center gap-6 text-sm font-medium text-muted md:flex" aria-label="Marketing">
            <a href="#coach" className="transition hover:text-ink">AI Coach</a>
            <a href="#features" className="transition hover:text-ink">Features</a>
            <a href="#how" className="transition hover:text-ink">How it works</a>
            <a href="#community" className="transition hover:text-ink">Community</a>
            <a href="#faq" className="transition hover:text-ink">FAQ</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            {user ? (
              <Button as={Link} to="/dashboard" size="sm" iconRight={ArrowRight}>Open app</Button>
            ) : (
              <>
                <Button as={Link} to="/login" variant="ghost" size="sm" className="hidden sm:inline-flex">Sign in</Button>
                <Button as={Link} to="/register" size="sm" iconRight={ArrowRight}>Get started</Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden pb-20 pt-32 sm:pt-36">
        <div className="absolute inset-0 bg-hero-glow" aria-hidden="true" />
        <div className="absolute inset-x-0 top-0 h-[560px] grid-bg opacity-40" aria-hidden="true" />
        <div className="relative mx-auto grid grid-cols-1 max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:px-8">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
              </span>
              The all-in-one fitness OS
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="mt-6 font-display text-4xl font-bold leading-[1.03] tracking-tight text-ink sm:text-6xl lg:text-[4.4rem]"
            >
              Train smarter.
              <br />
              <span className="text-gradient">Live stronger.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 }}
              className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg"
            >
              PulseFit brings your workouts, nutrition, progress, community and an AI Coach into one beautifully simple
              place — so you spend less time logging and more time improving.
            </motion.p>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.16 }}
              className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted"
            >
              <BadgeCheck className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
              A product by <span className="text-ink">Team Rylen</span>
              <span className="hidden text-line sm:inline" aria-hidden="true">·</span>
              <span>Design, engineering &amp; support in-house</span>
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.18 }}
              className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <Button as={Link} to={primaryTo} size="lg" variant="gradient" iconRight={ArrowRight}>
                {user ? 'Go to dashboard' : 'Start for free'}
              </Button>
              <Button as={Link} to="/login" size="lg" variant="secondary">
                Explore the demo
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-8 flex flex-wrap items-center gap-5"
            >
              <div className="flex -space-x-2">
                {TESTIMONIALS.map((person) => (
                  <img key={person.name} src={person.avatar} alt="" className="h-8 w-8 rounded-full border-2 border-canvas object-cover" />
                ))}
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                  <BadgeCheck className="h-3.5 w-3.5 text-brand" /> Built for real routines
                </div>
                <p className="mt-0.5 text-[11px] text-muted">Training, nutrition, progress and community in one place</p>
              </div>
              <div className="hidden items-center gap-2 text-xs text-muted sm:flex">
                <ShieldCheck className="h-4 w-4 text-aqua" /> Private by default
              </div>
            </motion.div>
          </div>

          <HeroMockup />
        </div>
      </section>

      {/* Stat strip */}
      <section className="border-y border-line bg-surface/40">
        <div className="mx-auto grid grid-cols-1 max-w-7xl grid-cols-2 divide-x divide-line px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
          {[
            ['6', 'Surfaces unified'],
            ['30', 'Curated guides'],
            ['47', 'Integration tests'],
            ['3-tier', 'AI provider chain'],
          ].map(([value, label]) => (
            <div key={label} className="px-4 py-6 text-center lg:px-8">
              <p className="font-display text-2xl font-bold text-ink sm:text-3xl">{value}</p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-muted">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">Everything in one place</p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Built for the way you actually train
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
            No more switching between a notes app, a calorie counter and a spreadsheet. PulseFit connects the dots so
            your data tells a story.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ delay: index * 0.05 }}
              className="card card-pad card-hover group"
            >
              <span
                className="flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110"
                style={{ backgroundColor: `${feature.accent}18`, color: feature.accent }}
              >
                <feature.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 font-display text-base font-semibold text-ink">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{feature.body}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* AI Coach */}
      <section id="coach" className="px-4 py-4 sm:px-6 lg:px-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-brand/20 bg-[#080d0a] p-6 text-white sm:p-10 lg:p-14">
          <div className="absolute inset-0 bg-hero-glow" aria-hidden="true" />
          <div className="absolute inset-0 grid-bg opacity-50" aria-hidden="true" />
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand/15 blur-3xl" aria-hidden="true" />
          <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-aqua/10 blur-3xl" aria-hidden="true" />

          <div className="relative grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> PulseFit Coach · AI
              </p>
              <h2 className="mt-5 max-w-xl font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-[2.7rem] lg:leading-[1.08]">
                A coach that already knows
                <br />
                <span className="text-gradient">your training week.</span>
              </h2>
              <p className="mt-5 max-w-lg text-sm leading-relaxed text-white/60 sm:text-base">
                Ask in plain language and get a short, precise answer built from your live PulseFit data — targets,
                streak, recent sessions, nutrition, hydration, weight trend and active goals — grounded in a curated
                evidence library.
              </p>

              <ul className="mt-7 space-y-3 text-sm text-white/70">
                {[
                  ['Reads your live logs', 'Personalised with today’s numbers, not generic templates.'],
                  ['Grounded in curated evidence', 'Retrieves the most relevant guides before answering.'],
                  ['Always available', 'Groq first, OpenRouter second, built-in rule engine as the final fallback.'],
                ].map(([title, body]) => (
                  <li key={title} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand/15 text-brand">
                      <Check className="h-3 w-3" />
                    </span>
                    <span>
                      <span className="font-semibold text-white">{title}.</span> <span className="text-white/55">{body}</span>
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button as={Link} to={user ? '/coach' : '/register'} size="lg" variant="gradient" icon={Sparkles} iconRight={ArrowRight}>
                  {user ? 'Open AI Coach' : 'Try the AI Coach'}
                </Button>
                <span className="text-[11px] font-medium text-white/40">Included on every account · not medical advice</span>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/45">
                {['1 · Groq', '2 · OpenRouter', '3 · Rule engine'].map((item, index) => (
                  <span key={item} className="inline-flex items-center gap-2">
                    {index > 0 && <ChevronRight className="h-3 w-3 text-white/25" aria-hidden="true" />}
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">{item}</span>
                  </span>
                ))}
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5 }}
              className="relative rounded-3xl border border-white/10 bg-white/[0.04] p-3 backdrop-blur-xl sm:p-4"
            >
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-gradient text-[#06110b]">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white">PulseFit Coach</p>
                  <p className="text-[10px] text-white/45">Live context · 30 evidence guides</p>
                </div>
                <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 px-2.5 py-1 text-[10px] font-semibold text-brand">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand" /> Online
                </span>
              </div>

              <div className="mt-3 space-y-3 rounded-2xl border border-white/10 bg-[#060a08]/80 p-4">
                <div className="flex justify-end">
                  <p className="max-w-[85%] rounded-2xl rounded-br-md bg-brand px-3.5 py-2.5 text-xs font-medium leading-relaxed text-[#0a0f0b]">
                    What should I train today?
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand/15 text-brand">
                    <Sparkles className="h-3.5 w-3.5" />
                  </span>
                  <div className="max-w-[88%] rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.05] px-3.5 py-2.5">
                    <p className="text-xs leading-relaxed text-white/80">
                      With 3 sessions already logged this week and 160 g protein on your plan, keep today to a 35–40
                      minute upper-body strength session: bench press, rows and overhead press, 3 sets each at 1–2 reps in
                      reserve.
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[9px] font-semibold uppercase tracking-wide text-white/40">
                      <span className="rounded-full bg-brand/15 px-2 py-0.5 text-brand">Groq</span>
                      <span className="rounded-full border border-white/10 px-2 py-0.5">Strength training basics</span>
                      <span className="rounded-full border border-white/10 px-2 py-0.5">~1.2s</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs text-white/40">
                <span className="flex-1 truncate">Ask about a lift, meal, recovery or your week…</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand text-[#06110b]">
                  <Send className="h-3.5 w-3.5" />
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Showcase */}
      <section className="relative overflow-hidden border-y border-line bg-surface/40 py-20 lg:py-28">
        <div className="absolute inset-0 bg-hero-glow opacity-60" aria-hidden="true" />
        <div className="relative mx-auto grid grid-cols-1 max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">Insight, not noise</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Turn consistency into a superpower
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted">
              PulseFit does the maths while you do the work. See weekly training load, calorie balance, macro
              distribution, personal records and body trends — all without touching a spreadsheet.
            </p>
            <ul className="mt-7 space-y-3">
              {[
                'Automatic calorie & macro targets from your profile',
                'Volume, frequency and PR tracking per exercise',
                'Weight, measurements and body-fat trends',
                'Streaks and goal milestones that keep you honest',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-muted">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand/15 text-brand">
                    <Check className="h-3 w-3" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <Button as={Link} to={primaryTo} className="mt-8" iconRight={ArrowRight} variant="secondary">
              See it with your data
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="card card-pad sm:translate-y-6">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-ink">Calories in vs out</p>
                <HeartPulse className="h-4 w-4 text-brand" />
              </div>
              <div className="mt-5 flex h-28 items-end gap-2">
                {[52, 68, 44, 78, 60, 86, 70].map((height, index) => (
                  <div key={index} className="flex flex-1 flex-col justify-end gap-1">
                    <div className="rounded-t-sm bg-brand/60" style={{ height: `${height * 0.7}%` }} />
                    <div className="rounded-b-sm bg-aqua/40" style={{ height: `${height * 0.35}%` }} />
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between text-[10px] text-muted">
                <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-brand/70" /> Intake</span>
                <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-aqua/60" /> Burned</span>
              </div>
            </div>

            <div className="card card-pad sm:translate-y-6">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-ink">Weight trend</p>
                <TrendingUp className="h-4 w-4 text-aqua" />
              </div>
              <svg viewBox="0 0 200 90" className="mt-4 w-full" aria-hidden="true">
                <defs>
                  <linearGradient id="landing-line" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#c8f751" />
                    <stop offset="1" stopColor="#3de1b0" />
                  </linearGradient>
                  <linearGradient id="landing-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#3de1b0" stopOpacity="0.25" />
                    <stop offset="1" stopColor="#3de1b0" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M0 20 C30 26, 40 34, 60 30 S95 46, 115 44 S150 62, 175 58 L200 62 L200 90 L0 90 Z" fill="url(#landing-fill)" />
                <path d="M0 20 C30 26, 40 34, 60 30 S95 46, 115 44 S150 62, 175 58 L200 62" fill="none" stroke="url(#landing-line)" strokeWidth="2.5" />
              </svg>
              <div className="mt-2 flex items-end justify-between">
                <div>
                  <p className="font-display text-xl font-bold text-ink">80.2 kg</p>
                  <p className="text-[10px] text-muted">Down 4.4 kg in 12 weeks</p>
                </div>
                <span className="badge bg-aqua/10 text-aqua">−5.2%</span>
              </div>
            </div>

            <div className="card card-pad sm:translate-y-6">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet/10 text-violet"><Target className="h-4 w-4" /></span>
                <div>
                  <p className="text-xs font-semibold text-ink">Bench press goal</p>
                  <p className="text-[10px] text-muted">100 kg · 88% complete</p>
                </div>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-elevated">
                <div className="h-full w-[88%] rounded-full bg-brand-gradient" />
              </div>
              <p className="mt-3 text-[11px] text-muted">12.4 kg to go — you are ahead of schedule.</p>
            </div>

            <div className="card card-pad sm:translate-y-6">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ember/10 text-ember"><Flame className="h-4 w-4" /></span>
                <div>
                  <p className="text-xs font-semibold text-ink">12-day streak</p>
                  <p className="text-[10px] text-muted">Personal best: 21 days</p>
                </div>
              </div>
              <div className="mt-4 flex gap-1.5">
                {Array.from({ length: 14 }).map((_, index) => (
                  <span key={index} className={`h-5 flex-1 rounded-sm ${index < 12 ? 'bg-brand/70' : 'bg-elevated'}`} />
                ))}
              </div>
              <p className="mt-3 text-[11px] text-muted">Two more sessions to beat your record.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">Three steps</p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">From zero to insight in minutes</h2>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {STEPS.map((step) => (
            <div key={step.number} className="card card-pad relative overflow-hidden">
              <span className="absolute right-4 top-2 font-display text-5xl font-bold text-line">{step.number}</span>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
                <step.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 font-display text-lg font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section id="community" className="border-y border-line bg-surface/40 py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">Real people, real progress</p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">The community is the cheat code</h2>
            </div>
            <Button as={Link} to="/register" variant="secondary" iconRight={ChevronRight}>Join PulseFit</Button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
            {TESTIMONIALS.map((person) => (
              <figure key={person.name} className="card card-pad flex h-full flex-col">
                <div className="flex items-center gap-0.5 text-brand">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-muted">“{person.quote}”</blockquote>
                <figcaption className="mt-5 flex items-center gap-3 border-t border-line pt-4">
                  <img src={person.avatar} alt="" className="h-9 w-9 rounded-full object-cover" />
                  <div>
                    <p className="text-sm font-semibold text-ink">{person.name}</p>
                    <p className="text-[11px] text-muted">{person.role}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">Questions</p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink">Good to know</h2>
        </div>
        <div className="mt-10 space-y-3">
          {[
            ['Is PulseFit free to try?', 'Yes. Create an account and use every tracking feature. The demo account is also fully loaded if you just want to explore.'],
            ['Can I track both strength and cardio?', 'Absolutely. Workouts support strength, cardio, HIIT, mobility and sports, with distance and duration fields for endurance sessions.'],
            ['How are calorie targets calculated?', 'We use the Mifflin-St Jeor equation with your activity level and goal, then adjust for muscle gain or fat loss. You can see the targets on your dashboard and nutrition page.'],
            ['Can I export my data?', 'Yes — download CSV reports for workouts, nutrition and progress, generate a branded PDF, or export your entire account as JSON from Settings.'],
            ['Is my data private?', 'By default your profile is visible to the community, but progress sharing is off until you enable it. You can go fully private or delete your account and data at any time.'],
            ['How does the AI Coach work?', 'It reads your live PulseFit context — targets, streak, recent workouts, nutrition, hydration, weight trend and goals — plus relevant passages from a curated evidence library. Requests try Groq first, then OpenRouter, then a built-in rule engine, so answers keep coming even if a provider is down. It gives general fitness guidance, not medical advice.'],
            ['How do I reach Team Rylen?', 'Message us on WhatsApp at +92 317 0236726, email support@pulsefit.app, or send a ticket from the Support page once you are signed in.'],
          ].map(([question, answer]) => (
            <details key={question} className="group card px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-ink">
                {question}
                <ChevronRight className="h-4 w-4 shrink-0 text-muted transition group-open:rotate-90" />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Team / ownership */}
      <section id="team" className="px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-line bg-surface/60 p-6 sm:p-10">
          <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-brand/10 blur-3xl" aria-hidden="true" />
          <div className="absolute -bottom-28 -left-20 h-64 w-64 rounded-full bg-aqua/10 blur-3xl" aria-hidden="true" />

          <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-center">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">The team behind PulseFit</p>
              <h2 className="mt-3 max-w-xl font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                A product by Team Rylen.
                <br />
                <span className="text-gradient">Built end to end in-house.</span>
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
                PulseFit is designed, engineered and maintained end to end by Team Rylen — a four-person team led by
                Rylen (founder &amp; team lead) that owns the product, the platform, the AI Coach and the support desk.
                One standard, every release.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {['Product strategy', 'Full-stack engineering', 'AI & data', 'Product design', 'Quality & delivery'].map((item) => (
                  <span key={item} className="rounded-full border border-line bg-elevated px-3 py-1.5 text-[11px] font-medium text-muted">
                    {item}
                  </span>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button as={Link} to="/support" variant="secondary" size="sm" iconRight={ArrowRight}>
                  Talk to the team
                </Button>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-brand/30 bg-brand/10 px-3.5 py-2 text-xs font-semibold text-brand transition hover:bg-brand/15"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  WhatsApp {WHATSAPP_DISPLAY}
                </a>
              </div>
            </div>

            <div className="rounded-3xl border border-line bg-elevated p-5 shadow-lift">
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gradient font-display text-xl font-bold text-black">
                  TR
                </span>
                <div>
                  <p className="font-display text-lg font-bold text-ink">Team Rylen</p>
                  <p className="text-xs text-muted">Four-person team · led by Rylen</p>
                </div>
                <span className="badge ml-auto bg-brand/10 text-brand">In-house</span>
              </div>

              <ul className="mt-5 space-y-3 border-t border-line pt-4">
                {TEAM_PILLARS.map((pillar) => (
                  <li key={pillar.title} className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-brand/20 bg-brand/10 text-brand">
                      <pillar.icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink">{pillar.title}</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{pillar.text}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex flex-col gap-2 border-t border-line pt-4">
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 rounded-xl border border-line bg-surface px-3 py-2.5 text-xs font-semibold text-ink transition hover:border-brand/40"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#25d366]/15 text-[#4ade80]">
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  WhatsApp Team Rylen
                  <span className="ml-auto font-medium text-muted">{WHATSAPP_DISPLAY}</span>
                </a>
                <p className="flex items-center gap-2 text-[11px] text-muted">
                  <BadgeCheck className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                  Owned and maintained by Team Rylen · led by Rylen
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-brand/25 bg-[#0a0f0b] px-6 py-14 text-center sm:px-12">
          <div className="absolute inset-0 bg-hero-glow" aria-hidden="true" />
          <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-brand/10 blur-3xl" aria-hidden="true" />
          <div className="absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-aqua/10 blur-3xl" aria-hidden="true" />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60">
              <Leaf className="h-3.5 w-3.5 text-brand" /> Start where you are
            </span>
            <h2 className="mx-auto mt-5 max-w-2xl font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Your strongest year starts with one logged session.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm text-white/55">
              Join thousands of people turning small, consistent actions into visible progress. Free to start. No
              credit card. No excuses.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button as={Link} to={primaryTo} size="lg" variant="gradient" iconRight={ArrowRight}>
                {user ? 'Open dashboard' : 'Create your account'}
              </Button>
              <Button as={Link} to="/login" size="lg" className="border-white/15 bg-white/[0.04] text-white hover:bg-white/[0.08]">
                Try the demo account
              </Button>
            </div>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-5 text-[11px] text-white/40">
              <span className="flex items-center gap-1.5"><Smartphone className="h-3.5 w-3.5" /> Works on every device</span>
              <span className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" /> Secure by default</span>
              <span className="flex items-center gap-1.5"><Bell className="h-3.5 w-3.5" /> Smart reminders</span>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-line bg-surface/40">
        <div className="mx-auto grid grid-cols-1 max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-8">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
              The all-in-one fitness tracker for people who want their effort to add up.
            </p>
            <div className="mt-5 inline-flex flex-wrap items-center gap-2 rounded-full border border-line bg-elevated px-3 py-1.5">
              <BadgeCheck className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
              <span className="text-[11px] font-semibold text-ink">A product by Team Rylen</span>
              <span className="h-3 w-px bg-line" aria-hidden="true" />
              <span className="text-[10px] text-muted">Design · Engineering · Support</span>
            </div>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex w-fit items-center gap-2 rounded-xl border border-line bg-elevated px-3 py-2 text-xs font-semibold text-ink transition hover:border-brand/40"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#4ade80]" aria-hidden="true" />
              WhatsApp {WHATSAPP_DISPLAY}
            </a>
            <p className="mt-4 text-[11px] text-muted">
              © {new Date().getFullYear()} PulseFit. All rights reserved.
            </p>
          </div>
          {[
            ['Product', [['AI Coach', '#coach'], ['Features', '#features'], ['Community', '#community'], ['Reports', '#features']]],
            ['Company', [['About', '#team'], ['Team Rylen', '#team'], ['WhatsApp', WHATSAPP_URL], ['Contact', '/support'], ['Privacy', '/settings']]],
            ['Resources', [['How it works', '#how'], ['FAQ', '#faq'], ['Sign in', '/login'], ['Create account', '/register']]],
          ].map(([title, links]) => (
            <div key={title}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{title}</p>
              <ul className="mt-4 space-y-2.5">
                {links.map(([label, href]) => (
                  <li key={label}>
                    {href.startsWith('/') ? (
                      <Link to={href} className="text-sm text-muted transition hover:text-ink">{label}</Link>
                    ) : (
                      <a
                        href={href}
                        className="text-sm text-muted transition hover:text-ink"
                        {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      >
                        {label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </footer>
    </div>
  );
}
