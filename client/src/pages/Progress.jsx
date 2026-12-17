import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  HeartPulse,
  LineChart,
  Pencil,
  Plus,
  RefreshCw,
  Ruler,
  Scale,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Tabs from '../components/ui/Tabs';
import { CardSkeleton, StatCardSkeleton } from '../components/ui/Skeleton';
import ProgressEditor from '../components/progress/ProgressEditor';
import { analyticsApi, progressApi } from '../api/endpoints';
import { apiError } from '../api';
import { MEASUREMENT_FIELDS, MOOD_OPTIONS, RANGE_OPTIONS } from '../utils/constants';
import { MultiLineChart, TrendArea } from '../components/charts/Charts';
import { formatDate, formatNumber } from '../utils/format';
import { usePageTitle } from '../hooks/usePageTitle';

function DeltaBadge({ value, unit = 'kg', invert = false }) {
  if (!value) return <Badge color="#94a3b8">No change</Badge>;
  const positive = value > 0;
  const good = invert ? !positive : positive;
  return (
    <Badge color={good ? '#3de1b0' : '#fb923c'} dot>
      {positive ? '+' : ''}{value} {unit}
    </Badge>
  );
}

export default function Progress() {
  usePageTitle('Progress');
  const [searchParams, setSearchParams] = useSearchParams();
  const [range, setRange] = useState(90);
  const [records, setRecords] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('weight');
  const [editor, setEditor] = useState({ open: false, record: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [listRes, analyticsRes] = await Promise.all([
        progressApi.list({ limit: 180 }),
        analyticsApi.progress(range),
      ]);
      setRecords(listRes.data.data.items);
      setAnalytics(analyticsRes.data.data);
    } catch (err) {
      setError(apiError(err, 'Could not load your progress.'));
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditor({ open: true, record: null });
      const next = new URLSearchParams(searchParams);
      next.delete('new');
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const latest = records[0];
  const previous = records[1];
  const weightChange =
    latest?.weightKg && previous?.weightKg ? Math.round((latest.weightKg - previous.weightKg) * 10) / 10 : 0;

  const measurementSeries = useMemo(() => {
    if (!analytics?.measurements) return [];
    return analytics.measurements.map((row) => ({
      label: row.label,
      weight: row.weightKg,
      waist: row.waist,
      chest: row.chest,
      arms: row.arms,
      hips: row.hips,
    }));
  }, [analytics]);

  const availableMeasurements = useMemo(() => {
    if (!analytics?.measurements?.length) return [];
    return MEASUREMENT_FIELDS.filter((field) => analytics.measurements.some((row) => row[field.key] !== undefined));
  }, [analytics]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await progressApi.remove(deleteTarget._id);
      toast.success('Check-in deleted.');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(apiError(err, 'Could not delete check-in.'));
    } finally {
      setDeleting(false);
    }
  };

  const summary = analytics?.summary || {};
  const performance = analytics?.performance || [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Body & performance"
        title="Progress"
        description="Weight, measurements and performance trends — the honest signal beneath the daily noise."
        actions={
          <>
            <Tabs items={RANGE_OPTIONS} value={range} onChange={setRange} />
            <Button icon={Plus} onClick={() => setEditor({ open: true, record: null })}>Log check-in</Button>
          </>
        }
      />

      {loading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => <StatCardSkeleton key={index} />)}
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2"><CardSkeleton rows={4} /></div>
            <CardSkeleton rows={4} />
          </div>
        </div>
      ) : error ? (
        <div className="card card-pad py-16 text-center">
          <p className="font-medium text-ink">{error}</p>
          <Button className="mt-4" variant="secondary" icon={RefreshCw} onClick={load}>Try again</Button>
        </div>
      ) : records.length === 0 ? (
        <EmptyState
          icon={Scale}
          title="Your progress story starts with one check-in"
          description="Log your weight, measurements or a performance metric. PulseFit turns those points into trends you can act on."
          actionLabel="Log your first check-in"
          onAction={() => setEditor({ open: true, record: null })}
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <div className="card card-pad">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Current weight</p>
                  <p className="mt-2 font-display text-2xl font-bold text-ink">{latest?.weightKg ?? '—'} <span className="text-base font-medium text-muted">kg</span></p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-aqua/10 text-aqua"><Scale className="h-5 w-5" /></span>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <DeltaBadge value={weightChange} invert />
                <span className="text-[11px] text-muted">since last check-in</span>
              </div>
            </div>

            <div className="card card-pad">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Range change</p>
                  <p className="mt-2 font-display text-2xl font-bold text-ink">{summary.change > 0 ? '+' : ''}{summary.change ?? 0} <span className="text-base font-medium text-muted">kg</span></p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-brand"><TrendingUp className="h-5 w-5" /></span>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <DeltaBadge value={summary.change} invert />
                <span className="text-[11px] text-muted">over {range} days</span>
              </div>
            </div>

            <div className="card card-pad">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Body fat</p>
                  <p className="mt-2 font-display text-2xl font-bold text-ink">{summary.latestBodyFat ? `${summary.latestBodyFat}%` : '—'}</p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet/10 text-violet"><Target className="h-5 w-5" /></span>
              </div>
              <p className="mt-3 text-[11px] text-muted">Latest recorded estimate</p>
            </div>

            <div className="card card-pad">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Resting heart rate</p>
                  <p className="mt-2 font-display text-2xl font-bold text-ink">{summary.latestRestingHr ? `${summary.latestRestingHr} ` : '—'}<span className="text-base font-medium text-muted">bpm</span></p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose/10 text-rose"><HeartPulse className="h-5 w-5" /></span>
              </div>
              <p className="mt-3 text-[11px] text-muted">Lower is often fitter — track the trend</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <div className="card card-pad xl:col-span-2">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="section-title text-base">Body trend</h2>
                  <p className="mt-0.5 text-xs text-muted">Every check-in in the last {range} days</p>
                </div>
                <Tabs
                  items={[
                    { value: 'weight', label: 'Weight' },
                    { value: 'measurements', label: 'Measurements' },
                  ]}
                  value={tab}
                  onChange={setTab}
                />
              </div>

              <div className="mt-5">
                {tab === 'weight' ? (
                  analytics?.weight?.length ? (
                    <TrendArea
                      data={analytics.weight}
                      xKey="label"
                      height={280}
                      series={[{ key: 'weightKg', name: 'Weight', color: '#3de1b0' }]}
                      valueFormatter={(value) => `${value} kg`}
                    />
                  ) : (
                    <EmptyState compact icon={Scale} title="No weight data yet" description="Add a weight to your next check-in to see the trend." className="border-0" />
                  )
                ) : availableMeasurements.length ? (
                  <MultiLineChart
                    data={measurementSeries}
                    xKey="label"
                    height={280}
                    series={availableMeasurements.map((field, index) => ({
                      key: field.key,
                      name: field.label,
                      color: ['#c8f751', '#3de1b0', '#a78bfa', '#fb923c', '#38bdf8', '#f472b6', '#94a3b8'][index % 7],
                    }))}
                    valueFormatter={(value) => `${value} cm`}
                  />
                ) : (
                  <EmptyState compact icon={Ruler} title="No measurements logged" description="Add chest, waist or arm measurements to compare over time." className="border-0" />
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div className="card card-pad">
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/10 text-brand"><Activity className="h-4 w-4" /></span>
                  <div>
                    <h2 className="section-title text-sm">Personal metrics</h2>
                    <p className="text-[11px] text-muted">Latest value per metric</p>
                  </div>
                </div>
                {performance.length === 0 ? (
                  <p className="mt-4 rounded-xl border border-dashed border-line px-3 py-6 text-center text-xs text-muted">
                    Add performance metrics like 1RM lifts or run times in your check-ins.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-2">
                    {performance.slice(0, 6).map((item) => (
                      <li key={item.label} className="flex items-center justify-between gap-2 rounded-xl border border-line bg-elevated px-3 py-2.5">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-ink">{item.label}</p>
                          <p className="text-[10px] text-muted">{formatDate(item.date, 'MMM d')}</p>
                        </div>
                        <span className="shrink-0 font-display text-sm font-bold text-brand">
                          {formatNumber(item.value)} <span className="text-[10px] font-medium text-muted">{item.unit}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="card card-pad">
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet/10 text-violet"><Sparkles className="h-4 w-4" /></span>
                  <div>
                    <h2 className="section-title text-sm">Consistency</h2>
                    <p className="text-[11px] text-muted">Check-ins this range</p>
                  </div>
                </div>
                <p className="mt-4 font-display text-3xl font-bold text-ink">{summary.records ?? 0}</p>
                <p className="mt-1 text-xs text-muted">
                  {summary.records >= 8 ? 'Excellent tracking cadence. The trend is reliable.' : 'A few more check-ins will make the trend clearer.'}
                </p>
                <div className="mt-4 flex gap-1.5">
                  {Array.from({ length: 14 }).map((_, index) => (
                    <span key={index} className={`h-6 flex-1 rounded-sm ${index < Math.min(14, summary.records || 0) ? 'bg-brand/70' : 'bg-elevated'}`} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 className="section-title text-base">Check-in history</h2>
                <p className="mt-0.5 text-xs text-muted">{records.length} records</p>
              </div>
              <Button variant="secondary" size="sm" icon={Plus} onClick={() => setEditor({ open: true, record: null })}>Add</Button>
            </div>
            <div className="divide-y divide-line">
              {records.slice(0, 12).map((record) => {
                const mood = MOOD_OPTIONS.find((option) => option.value === record.mood);
                return (
                  <div key={record._id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3 sm:w-44">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                        <CalendarDays className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-ink">{formatDate(record.date, 'MMM d, yyyy')}</p>
                        <p className="text-[11px] text-muted">{mood ? `${mood.emoji} ${mood.label}` : 'Logged'}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 flex-1 grid-cols-2 gap-2 sm:grid-cols-4">
                      <div className="rounded-lg border border-line bg-elevated px-2.5 py-1.5">
                        <p className="text-[9px] uppercase tracking-wide text-muted">Weight</p>
                        <p className="text-xs font-semibold text-ink">{record.weightKg ? `${record.weightKg} kg` : '—'}</p>
                      </div>
                      <div className="rounded-lg border border-line bg-elevated px-2.5 py-1.5">
                        <p className="text-[9px] uppercase tracking-wide text-muted">Body fat</p>
                        <p className="text-xs font-semibold text-ink">{record.bodyFatPct ? `${record.bodyFatPct}%` : '—'}</p>
                      </div>
                      <div className="rounded-lg border border-line bg-elevated px-2.5 py-1.5">
                        <p className="text-[9px] uppercase tracking-wide text-muted">Resting HR</p>
                        <p className="text-xs font-semibold text-ink">{record.restingHeartRate ? `${record.restingHeartRate}` : '—'}</p>
                      </div>
                      <div className="rounded-lg border border-line bg-elevated px-2.5 py-1.5">
                        <p className="text-[9px] uppercase tracking-wide text-muted">Waist</p>
                        <p className="text-xs font-semibold text-ink">{record.measurements?.waist ? `${record.measurements.waist} cm` : '—'}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 sm:ml-2">
                      <button type="button" onClick={() => setEditor({ open: true, record })} className="btn-icon h-8 w-8" aria-label="Edit check-in">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => setDeleteTarget(record)} className="btn-icon h-8 w-8 hover:border-rose-500/40 hover:text-rose-400" aria-label="Delete check-in">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      <ProgressEditor
        open={editor.open}
        record={editor.record}
        onClose={() => setEditor({ open: false, record: null })}
        onSaved={load}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete this check-in?"
        description={deleteTarget ? `The record from ${formatDate(deleteTarget.date)} will be permanently removed.` : ''}
        confirmLabel="Delete record"
      />
    </div>
  );
}
