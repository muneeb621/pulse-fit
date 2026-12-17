import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BellRing,
  Clock,
  Pencil,
  Plus,
  RefreshCw,
  Timer,
  Trash2,
  Zap,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Toggle from '../components/ui/Toggle';
import { CardSkeleton } from '../components/ui/Skeleton';
import ReminderEditor from '../components/reminders/ReminderEditor';
import { reminderApi } from '../api/endpoints';
import { apiError } from '../api';
import { REMINDER_TYPE_META, WEEKDAYS } from '../utils/constants';
import { REMINDER_ICONS } from '../utils/icons';
import { usePageTitle } from '../hooks/usePageTitle';

function daysLabel(days = []) {
  if (days.length === 7) return 'Every day';
  if (days.length === 5 && [1, 2, 3, 4, 5].every((day) => days.includes(day))) return 'Weekdays';
  if (days.length === 2 && days.includes(0) && days.includes(6)) return 'Weekends';
  return [...days]
    .sort((a, b) => a - b)
    .map((day) => WEEKDAYS.find((item) => item.value === day)?.label)
    .filter(Boolean)
    .join(', ');
}

function formatTime(time) {
  if (!time) return '—';
  const [hour, minute] = time.split(':').map(Number);
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export default function Reminders() {
  usePageTitle('Reminders');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editor, setEditor] = useState({ open: false, reminder: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await reminderApi.list();
      setItems(data.data.items);
    } catch (err) {
      setError(apiError(err, 'Could not load reminders.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const stats = useMemo(() => {
    const today = new Date().getDay();
    const enabled = items.filter((item) => item.enabled);
    return {
      total: items.length,
      enabled: enabled.length,
      today: enabled.filter((item) => !item.daysOfWeek || item.daysOfWeek.includes(today)).length,
    };
  }, [items]);

  const toggle = async (reminder) => {
    setTogglingId(reminder._id);
    setItems((current) => current.map((item) => (item._id === reminder._id ? { ...item, enabled: !item.enabled } : item)));
    try {
      await reminderApi.toggle(reminder._id);
    } catch (err) {
      setItems((current) => current.map((item) => (item._id === reminder._id ? { ...item, enabled: reminder.enabled } : item)));
      toast.error(apiError(err, 'Could not update reminder.'));
    } finally {
      setTogglingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await reminderApi.remove(deleteTarget._id);
      setItems((current) => current.filter((item) => item._id !== deleteTarget._id));
      toast.success('Reminder deleted.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(apiError(err, 'Could not delete reminder.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Consistency on autopilot"
        title="Reminders"
        description="Set the nudges that keep your training, meals and hydration on schedule."
        actions={<Button icon={Plus} onClick={() => setEditor({ open: true, reminder: null })}>New reminder</Button>}
      />

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="card px-4 py-3.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">Total</p>
          <p className="mt-1 font-display text-xl font-bold text-ink sm:text-2xl">{stats.total}</p>
        </div>
        <div className="card px-4 py-3.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">Enabled</p>
          <p className="mt-1 font-display text-xl font-bold text-ink sm:text-2xl">{stats.enabled}</p>
        </div>
        <div className="card px-4 py-3.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">Scheduled today</p>
          <p className="mt-1 font-display text-xl font-bold text-ink sm:text-2xl">{stats.today}</p>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => <CardSkeleton key={index} rows={2} />)}
        </div>
      ) : error ? (
        <div className="card card-pad py-12 text-center">
          <p className="font-medium text-ink">{error}</p>
          <Button className="mt-4" variant="secondary" icon={RefreshCw} onClick={load}>Try again</Button>
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={BellRing}
          title="No reminders yet"
          description="Create a reminder for your evening walk, protein shake or weekly weigh-in. Small nudges, big consistency."
          actionLabel="Create your first reminder"
          onAction={() => setEditor({ open: true, reminder: null })}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((reminder) => {
            const meta = REMINDER_TYPE_META[reminder.type] || REMINDER_TYPE_META.custom;
            const Icon = REMINDER_ICONS[reminder.type] || BellRing;
            const today = new Date().getDay();
            const scheduledToday = reminder.enabled && (!reminder.daysOfWeek || reminder.daysOfWeek.includes(today));
            return (
              <article key={reminder._id} className={`card card-pad ${reminder.enabled ? '' : 'opacity-70'}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: `${meta.color}18`, color: meta.color }}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-base font-semibold text-ink">{reminder.title}</h3>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <Badge color={meta.color}>{meta.label}</Badge>
                        {scheduledToday && <Badge color="#c8f751" dot>Today</Badge>}
                      </div>
                    </div>
                  </div>
                  <Toggle
                    checked={reminder.enabled}
                    onChange={() => toggle(reminder)}
                    disabled={togglingId === reminder._id}
                    label=""
                  />
                </div>

                <div className="mt-4 flex items-center gap-3 rounded-xl border border-line bg-elevated px-3 py-2.5">
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                    <Clock className="h-4 w-4 text-brand" /> {formatTime(reminder.time)}
                  </span>
                  <span className="h-4 w-px bg-line" />
                  <span className="text-xs text-muted">{daysLabel(reminder.daysOfWeek)}</span>
                </div>

                {reminder.notes && <p className="mt-3 text-xs leading-relaxed text-muted">{reminder.notes}</p>}

                <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                  <span className="text-[11px] text-muted">{reminder.enabled ? 'Active' : 'Paused'}</span>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => setEditor({ open: true, reminder })} className="btn-icon h-8 w-8" aria-label={`Edit ${reminder.title}`}>
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => setDeleteTarget(reminder)} className="btn-icon h-8 w-8 hover:border-rose-500/40 hover:text-rose-400" aria-label={`Delete ${reminder.title}`}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="card card-pad flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ember/10 text-ember"><Zap className="h-5 w-5" /></span>
          <div>
            <p className="font-display text-sm font-semibold text-ink">Reminder science</p>
            <p className="text-xs text-muted">Anchor a new habit to something you already do — like a reminder right after your morning coffee.</p>
          </div>
        </div>
        <Button variant="secondary" icon={Timer} onClick={() => setEditor({ open: true, reminder: null })}>
          Add a nudge
        </Button>
      </div>

      <ReminderEditor
        open={editor.open}
        reminder={editor.reminder}
        onClose={() => setEditor({ open: false, reminder: null })}
        onSaved={load}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete this reminder?"
        description={deleteTarget ? `“${deleteTarget.title}” will stop appearing in your schedule.` : ''}
        confirmLabel="Delete reminder"
      />
    </div>
  );
}
