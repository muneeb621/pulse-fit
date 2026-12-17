import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft, Activity, Flame, TrendingUp } from 'lucide-react';
import Logo from '../components/Logo';

const HIGHLIGHTS = [
  { icon: Activity, label: 'Workouts logged', value: '12.4k', accent: '#c8f751' },
  { icon: Flame, label: 'Avg. streak', value: '9 days', accent: '#fb923c' },
  { icon: TrendingUp, label: 'Progress tracked', value: '98%', accent: '#3de1b0' },
];

export default function AuthLayout() {
  return (
    <div className="grid grid-cols-1 min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden border-r border-line bg-[#070a08] p-10 lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 bg-hero-glow" aria-hidden="true" />
        <div className="absolute inset-0 grid-bg opacity-60" aria-hidden="true" />
        <div className="absolute -right-24 top-1/4 h-80 w-80 rounded-full bg-brand/10 blur-3xl" aria-hidden="true" />
        <div className="absolute -left-16 bottom-0 h-72 w-72 rounded-full bg-aqua/10 blur-3xl" aria-hidden="true" />

        <div className="relative">
          <Logo size="lg" />
          <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/40">
            A product by Team Rylen
          </p>
        </div>

        <div className="relative max-w-md">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" /> Your fitness operating system
          </p>
          <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-white">
            Your body.
            <br />
            Your data.
            <br />
            <span className="text-gradient">Your edge.</span>
          </h1>
          <p className="mt-5 text-sm leading-relaxed text-white/55">
            One place for training, nutrition, progress and the people who keep you accountable. Built for people who
            take their goals seriously — without taking themselves too seriously.
          </p>

          <div className="mt-8 grid grid-cols-3 gap-3">
            {HIGHLIGHTS.map((item) => (
              <div key={item.label} className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 backdrop-blur">
                <item.icon className="h-4 w-4" style={{ color: item.accent }} />
                <p className="mt-3 font-display text-lg font-bold text-white">{item.value}</p>
                <p className="mt-0.5 text-[10px] leading-tight text-white/45">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur">
          <p className="text-sm leading-relaxed text-white/70">
            “PulseFit replaced three apps and a spreadsheet. I finally see the whole picture — and my bench went up 15 kg
            in three months.”
          </p>
          <div className="mt-3 flex items-center gap-2.5">
            <img
              src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=80&q=80&auto=format&fit=crop"
              alt=""
              className="h-8 w-8 rounded-full object-cover"
            />
            <div>
              <p className="text-xs font-semibold text-white">Jordan Blake</p>
              <p className="text-[10px] text-white/45">Powerlifter · 2 years on PulseFit</p>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex min-h-screen flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <Logo />
          </div>
          <Link to="/" className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-muted transition hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> Back home
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-md">
            <Outlet />
          </div>
        </div>

        <p className="text-center text-[11px] text-muted">
          © {new Date().getFullYear()} PulseFit · A product by Team Rylen ·{' '}
          <a href="https://wa.me/923170236726" target="_blank" rel="noopener noreferrer" className="font-medium text-brand hover:underline">
            WhatsApp +92 317 0236726
          </a>
        </p>
      </main>
    </div>
  );
}
