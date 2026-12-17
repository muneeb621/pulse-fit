import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { differenceInCalendarDays } from 'date-fns';
import {
  Archive,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Goal as GoalIcon,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Target,
  Trash2,
  Trophy,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Tabs from '../components/ui/Tabs';
import EmptyState from '../components/ui/EmptyState';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import ProgressRing from '../components/ui/ProgressRing';
import { CardSkeleton } from '../components/ui/Skeleton';
import GoalEditor from '../components/goals/GoalEditor';
import { goalApi } from '../api/endpoints';
import { apiError } from '../api';
import { GOAL_TYPE_META } from '../utils/constants';
import { GOAL_ICONS } from '../utils/icons';
import { formatDate, formatNumber, toDate } from '../utils/format';
import { usePageTitle } from '../hooks/usePageTitle';

const FILTERS = [
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
  { value: 'archived', label: 'Archived' },
  { value: 'all', label: 'All' },
];

function deadlineInfo(deadline) {
  if (!deadline) return null;
  const days = differenceInCalendarDays(toDate(deadline), new Date());
  if (days < 0) return { label: `${Math.abs(days)}d overdue`, color: '#f472b6', overdue: true };
  if (days === 0) return { label: 'Due today', color: '#fb923c' };
  if (days <= 7) return { label: `${days}d left`, color: '#fb923c' };
  return { label: `${days}d left`, color: '#94a3b8' };
}

export default function Goals() {
  usePageTitle('Goals');
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('active');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editor, setEditor] = useState({ open: false, goal: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await goalApi.list(filter === 'all' ? {} : { status: filter });
      setItems(data.data.items);
    } catch (err) {
      setError(apiError(err, 'Could not load your goals.'));
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditor({ open: true, goal: null });
      const next = new URLSearchParams(searchParams);
      next.delete('new');
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const stats = useMemo(() => {
    const active = items.filter((goal) => goal.status === 'active');
    const completed = items.filter((goal) => goal.status === 'completed');
    const avg = active.length
      ? Math.round(active.reduce((sum, goal) => sum + (goal.progressPct || 0), 0) / active.length)
      : 0;
    return { active: active.length, completed: completed.length, avg };
  }, [items]);

  const changeStatus = async (goal, status) => {
    setUpdatingId(goal._id);
    try {
      await goalApi.setStatus(goal._id, status);
      toast.success(
        status === 'completed' ? 'Goal completed. Outstanding.' : status === 'archived' ? 'Goal archived.' : 'Goal reactivated.'
      );
      load();
    } catch (err) {
      toast.error(apiError(err, 'Could not update goal.'));
    } finally {
      setUpdatingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await goalApi.remove(deleteTarget._id);
      toast.success('Goal deleted.');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(apiError(err, 'Could not delete goal.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Direction over motion"
        title="Goals"
        description="Set the target, track the gap and celebrate the moment you close it."
        actions={<Button icon={Plus} onClick={() => setEditor({ open: true, goal: null })}>New goal</Button>}
      />

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="card px-4 py-3.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">Active goals</p>
          <p className="mt-1 font-display text-xl font-bold text-ink sm:text-2xl">{stats.active}</p>
        </div>
        <div className="card px-4 py-3.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">Completed</p>
          <p className="mt-1 font-display text-xl font-bold text-ink sm:text-2xl">{stats.completed}</p>
        </div>
        <div className="card px-4 py-3.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">Avg. progress</p>
          <p className="mt-1 font-display text-xl font-bold text-ink sm:text-2xl">{stats.avg}%</p>
        </div>
      </div>

      <Tabs items={FILTERS} value={filter} onChange={setFilter} />

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => <CardSkeleton key={index} rows={3} />)}
        </div>
      ) : error ? (
        <div className="card card-pad py-12 text-center">
          <p className="font-medium text-ink">{error}</p>
          <Button className="mt-4" variant="secondary" icon={RefreshCw} onClick={load}>Try again</Button>
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Target}
          title={filter === 'active' ? 'No active goals' : `No ${filter} goals`}
          description={
            filter === 'active'
              ? 'A goal gives your training a destination. Set one and PulseFit will track the gap.'
              : 'Goals you move here will appear in this list.'
          }
          actionLabel={filter === 'active' ? 'Create your first goal' : undefined}
          onAction={filter === 'active' ? () => setEditor({ open: true, goal: null }) : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((goal) => {
            const meta = GOAL_TYPE_META[goal.type] || GOAL_TYPE_META.custom;
            const Icon = GOAL_ICONS[goal.type] || GoalIcon;
            const pct = goal.progressPct || 0;
            const deadline = deadlineInfo(goal.deadline);
            const remaining = Math.abs((goal.targetValue || 0) - (goal.currentValue || 0));
            const isBusy = updatingId === goal._id;
            return (
              <article key={goal._id} className="card card-pad flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: `${meta.color}18`, color: meta.color }}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="line-clamp-2 font-display text-base font-semibold text-ink">{goal.title}</h3>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <Badge color={meta.color}>{meta.label}</Badge>
                        {goal.status === 'completed' && <Badge color="#3de1b0" dot>Completed</Badge>}
                        {goal.status === 'archived' && <Badge color="#94a3b8">Archived</Badge>}
                      </div>
                    </div>
                  </div>
                  <ProgressRing value={pct} size={54} stroke={6} color={goal.status === 'completed' ? '#3de1b0' : meta.color}>
                    <span className="text-[10px] font-bold text-ink">{pct}%</span>
                  </ProgressRing>
                </div>

                <div className="mt-4 rounded-xl border border-line bg-elevated p-3">
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-[10px] uppercase tracking-wide text-muted">Current</p>
                      <p className="mt-0.5 font-display text-lg font-bold text-ink">
                        {formatNumber(goal.currentValue)} <span className="text-xs font-medium text-muted">{goal.unit}</span>
                      </p>
                    </div>
                    <ArrowRight className="mb-1.5 h-4 w-4 text-muted" />
                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-wide text-muted">Target</p>
                      <p className="mt-0.5 font-display text-lg font-bold text-ink">
                        {formatNumber(goal.targetValue)} <span className="text-xs font-medium text-muted">{goal.unit}</span>
                      </p>
                    </div>
                  </div>
                  <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-surface">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: meta.color }} />
                  </div>
                  <p className="mt-2 text-[11px] text-muted">
                    {goal.status === 'completed'
                      ? 'Target reached — take the win.'
                      : `${formatNumber(remaining)} ${goal.unit || 'units'} to go`}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-muted">
                  {goal.deadline && (
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-3.5 w-3.5" /> {formatDate(goal.deadline, 'MMM d, yyyy')}
                    </span>
                  )}
                  {deadline && <Badge color={deadline.color}>{deadline.label}</Badge>}
                </div>

                {goal.notes && <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted">“{goal.notes}”</p>}

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3">
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => setEditor({ open: true, goal })} className="btn-icon h-8 w-8" aria-label={`Edit ${goal.title}`}>
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => setDeleteTarget(goal)} className="btn-icon h-8 w-8 hover:border-rose-500/40 hover:text-rose-400" aria-label={`Delete ${goal.title}`}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {goal.status === 'active' && (
                      <>
                        <button type="button" disabled={isBusy} onClick={() => changeStatus(goal, 'completed')} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-aqua transition hover:bg-aqua/10 disabled:opacity-50">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Complete
                        </button>
                        <button type="button" disabled={isBusy} onClick={() => changeStatus(goal, 'archived')} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-muted transition hover:bg-elevated hover:text-ink disabled:opacity-50">
                          <Archive className="h-3.5 w-3.5" /> Archive
                        </button>
                      </>
                    )}
                    {goal.status !== 'active' && (
                      <button type="button" disabled={isBusy} onClick={() => changeStatus(goal, 'active')} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-brand transition hover:bg-brand/10 disabled:opacity-50">
                        <RotateCcw className="h-3.5 w-3.5" /> Reactivate
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="card card-pad flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-brand"><Sparkles className="h-5 w-5" /></span>
          <div>
            <p className="font-display text-sm font-semibold text-ink">Goal-setting tip</p>
            <p className="text-xs text-muted">Aim for a target that is 4–8 weeks away. Long enough to matter, short enough to stay urgent.</p>
          </div>
        </div>
        <Button variant="secondary" icon={Trophy} onClick={() => setFilter('completed')}>
          See completed wins
        </Button>
      </div>

      <GoalEditor
        open={editor.open}
        goal={editor.goal}
        onClose={() => setEditor({ open: false, goal: null })}
        onSaved={load}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete this goal?"
        description={deleteTarget ? `“${deleteTarget.title}” and its progress history will be permanently removed.` : ''}
        confirmLabel="Delete goal"
      />
    </div>
  );
}
