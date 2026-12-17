import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Dumbbell,
  Inbox,
  LifeBuoy,
  Loader2,
  MessagesSquare,
  RefreshCw,
  Salad,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import EmptyState from '../components/ui/EmptyState';
import { adminApi } from '../api/endpoints';
import { apiError } from '../api';
import { usePageTitle } from '../hooks/usePageTitle';
import { formatNumber, formatRelative } from '../utils/format';

const STATUS_META = {
  open: { label: 'Open', color: '#fb923c' },
  in_progress: { label: 'In progress', color: '#38bdf8' },
  resolved: { label: 'Resolved', color: '#3de1b0' },
};

function MetricCard({ icon: Icon, label, value, hint, color }) {
  return (
    <div className="card card-pad">
      <div className="flex items-start justify-between gap-3">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
          style={{ backgroundColor: `${color}18`, color }}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 font-display text-2xl font-bold tracking-tight text-ink">{formatNumber(value)}</p>
      <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{label}</p>
      {hint && <p className="mt-1 text-[11px] text-muted">{hint}</p>}
    </div>
  );
}

export default function AdminDashboard() {
  usePageTitle('Admin console');

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async ({ silent = false } = {}) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    try {
      const { data } = await adminApi.stats();
      setStats(data.data);
    } catch (error) {
      toast.error(apiError(error, 'Could not load the admin overview.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const modules = [
    {
      to: '/admin/feedback',
      icon: Inbox,
      color: '#c8f751',
      title: 'Feedback inbox',
      description: 'Search member tickets, reply to conversations and move statuses forward.',
    },
    {
      to: '/community',
      icon: MessagesSquare,
      color: '#a78bfa',
      title: 'Community feed',
      description: 'Review posts and replies. Admins can remove inappropriate content.',
    },
    {
      to: '/reports',
      icon: LifeBuoy,
      color: '#38bdf8',
      title: 'Reports & exports',
      description: 'Generate workout, nutrition and progress reports for any date range.',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin"
        title="Admin console"
        description="A platform-wide view of members, activity and the support queue."
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              icon={RefreshCw}
              loading={refreshing}
              onClick={() => load({ silent: true })}
            >
              Refresh
            </Button>
            <Button as={Link} to="/admin/feedback" size="sm" icon={Inbox}>
              Feedback inbox
            </Button>
          </>
        }
      />

      {loading ? (
        <div className="card card-pad flex items-center justify-center gap-2 py-20 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin text-brand" /> Loading admin overview…
        </div>
      ) : !stats ? (
        <EmptyState
          icon={ShieldCheck}
          title="Admin data unavailable"
          description="The overview could not be loaded. Try refreshing the page."
          actionLabel="Try again"
          onAction={() => load()}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard icon={Users} label="Members" value={stats.totals.users} color="#c8f751" hint={`+${stats.newMembers7d} in the last 7 days`} />
            <MetricCard icon={Dumbbell} label="Workouts logged" value={stats.totals.workouts} color="#3de1b0" />
            <MetricCard icon={Salad} label="Meals logged" value={stats.totals.meals} color="#38bdf8" />
            <MetricCard icon={MessagesSquare} label="Community posts" value={stats.totals.posts} color="#a78bfa" />
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.2fr_1fr]">
            <section className="card overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
                <div>
                  <h2 className="section-title text-base">Support queue</h2>
                  <p className="mt-0.5 text-xs text-muted">Tickets from members, newest first</p>
                </div>
                <Badge color={stats.feedback.open ? '#fb923c' : '#3de1b0'} dot>
                  {stats.feedback.open ? `${stats.feedback.open} open` : 'Inbox clear'}
                </Badge>
              </div>

              <div className="grid grid-cols-3 divide-x divide-line border-b border-line">
                {[
                  { label: 'Open', value: stats.feedback.open, icon: Clock, color: '#fb923c' },
                  { label: 'In progress', value: stats.feedback.in_progress, icon: LifeBuoy, color: '#38bdf8' },
                  { label: 'Resolved', value: stats.feedback.resolved, icon: CheckCircle2, color: '#3de1b0' },
                ].map((item) => (
                  <div key={item.label} className="px-4 py-3">
                    <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">
                      <item.icon className="h-3 w-3" style={{ color: item.color }} /> {item.label}
                    </p>
                    <p className="mt-1 font-display text-lg font-bold text-ink">{item.value}</p>
                  </div>
                ))}
              </div>

              {stats.recentFeedback.length === 0 ? (
                <EmptyState compact icon={Inbox} title="No tickets yet" description="Member messages will appear here." className="border-0" />
              ) : (
                <ul className="divide-y divide-line">
                  {stats.recentFeedback.map((ticket) => {
                    const meta = STATUS_META[ticket.status] || STATUS_META.open;
                    return (
                      <li key={ticket.id}>
                        <Link
                          to="/admin/feedback"
                          className="flex items-start justify-between gap-3 px-5 py-3 transition hover:bg-elevated/60"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-ink">{ticket.subject}</p>
                            <p className="mt-0.5 truncate text-[11px] text-muted">
                              {ticket.name} · {formatRelative(ticket.createdAt)}
                            </p>
                          </div>
                          <Badge color={meta.color} dot>
                            {meta.label}
                          </Badge>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}

              <div className="border-t border-line px-5 py-3">
                <Link to="/admin/feedback" className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline">
                  Open the feedback inbox <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </section>

            <section className="card overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
                <div>
                  <h2 className="section-title text-base">New members</h2>
                  <p className="mt-0.5 text-xs text-muted">{stats.newMembers7d} joined in the last 7 days</p>
                </div>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/10 text-brand">
                  <UserPlus className="h-4 w-4" />
                </span>
              </div>

              {stats.recentUsers.length === 0 ? (
                <EmptyState compact icon={Users} title="No members yet" description="New sign-ups will appear here." className="border-0" />
              ) : (
                <ul className="divide-y divide-line">
                  {stats.recentUsers.map((member) => (
                    <li key={member.id}>
                      <Link to={`/u/${member.id}`} className="flex items-center gap-3 px-5 py-3 transition hover:bg-elevated/60">
                        <Avatar src={member.avatar} name={member.name} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-ink">{member.name}</p>
                          <p className="truncate text-[11px] text-muted">@{member.username}</p>
                        </div>
                        <span className="shrink-0 text-[10px] text-muted">{formatRelative(member.createdAt)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <section>
            <h2 className="section-title mb-3 text-base">Administration modules</h2>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {modules.map((module) => (
                <Link key={module.to} to={module.to} className="card card-pad group transition hover:border-brand/30">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${module.color}18`, color: module.color }}
                  >
                    <module.icon className="h-5 w-5" />
                  </span>
                  <p className="mt-3 flex items-center gap-1.5 font-display text-sm font-semibold text-ink">
                    {module.title}
                    <ArrowRight className="h-3.5 w-3.5 text-muted transition group-hover:translate-x-0.5 group-hover:text-brand" />
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{module.description}</p>
                </Link>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
