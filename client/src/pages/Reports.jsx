import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CalendarRange,
  Download,
  FileSpreadsheet,
  FileText,
  Flame,
  RefreshCw,
  Salad,
  Scale,
  Timer,
  TrendingUp,
  Dumbbell,
  Loader2,
  Check,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { PageSkeleton } from '../components/ui/Skeleton';
import { Input } from '../components/ui/Input';
import { reportApi } from '../api/endpoints';
import { apiError } from '../api';
import { useAuth } from '../context/AuthContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { CATEGORY_META } from '../utils/constants';
import { downloadBlob, downloadReportPdf } from '../utils/pdf';
import { formatDate, formatDuration, formatNumber, formatVolume, shiftDateKey, todayKey } from '../utils/format';

const PRESETS = [
  { value: 7, label: 'Last 7 days' },
  { value: 30, label: 'Last 30 days' },
  { value: 90, label: 'Last 90 days' },
];

const EXPORTS = [
  {
    type: 'workouts',
    title: 'Workout log',
    description: 'Every session with duration, calories, volume and tags.',
    icon: Dumbbell,
    color: '#c8f751',
  },
  {
    type: 'nutrition',
    title: 'Nutrition log',
    description: 'All meals with calories and macro breakdowns.',
    icon: Salad,
    color: '#fb923c',
  },
  {
    type: 'progress',
    title: 'Body progress',
    description: 'Weight, body fat, heart rate and measurements.',
    icon: Scale,
    color: '#3de1b0',
  },
];

export default function Reports() {
  usePageTitle('Reports');
  const { user } = useAuth();
  const [range, setRange] = useState(30);
  const [from, setFrom] = useState(shiftDateKey(todayKey(), -29));
  const [to, setTo] = useState(todayKey());
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(null);

  const applyPreset = (days) => {
    setRange(days);
    setTo(todayKey());
    setFrom(shiftDateKey(todayKey(), -(days - 1)));
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await reportApi.summary({ from, to });
      setSummary(data.data);
    } catch (err) {
      setError(apiError(err, 'Could not build this report.'));
    } finally {
      setLoading(false);
    }
  }, [from, to]);

  useEffect(() => {
    load();
  }, [load]);

  const downloadCsv = async (type) => {
    setExporting(type);
    try {
      const response = await reportApi.exportCsv({ type, from, to });
      const filename = `pulsefit-${type}-${from}_${to}.csv`;
      downloadBlob(new Blob([response.data], { type: 'text/csv;charset=utf-8' }), filename);
      toast.success(`${type[0].toUpperCase()}${type.slice(1)} CSV downloaded.`);
    } catch (err) {
      toast.error(apiError(err, 'Could not export this data.'));
    } finally {
      setExporting(null);
    }
  };

  const downloadPdf = () => {
    if (!summary) return;
    try {
      downloadReportPdf(summary, user);
      toast.success('PDF report generated.');
    } catch (_err) {
      toast.error('Could not generate the PDF.');
    }
  };

  const totals = summary?.workoutTotals;
  const nutrition = summary?.nutritionTotals;
  const progress = summary?.progress;

  const metrics = useMemo(() => {
    if (!summary) return [];
    const activeDays = new Set(summary.workouts.map((workout) => workout.date)).size;
    return [
      { label: 'Workouts', value: formatNumber(totals.sessions), sub: `${activeDays} active days`, icon: Dumbbell, color: '#c8f751' },
      { label: 'Training time', value: formatDuration(totals.minutes), sub: `${totals.avgSessionMin} min avg`, icon: Timer, color: '#3de1b0' },
      { label: 'Volume lifted', value: formatVolume(totals.volume), sub: 'Total load moved', icon: TrendingUp, color: '#a78bfa' },
      { label: 'Calories burned', value: formatNumber(totals.calories), sub: 'From workouts', icon: Flame, color: '#fb923c' },
      { label: 'Calories in', value: formatNumber(nutrition.calories), sub: `${formatNumber(nutrition.entries)} food entries`, icon: Salad, color: '#38bdf8' },
      { label: 'Protein', value: `${formatNumber(nutrition.protein)}g`, sub: 'Total consumed', icon: Flame, color: '#f472b6' },
      { label: 'Weight change', value: `${progress.change > 0 ? '+' : ''}${progress.change ?? 0} kg`, sub: progress.startWeight ? `${progress.startWeight} → ${progress.endWeight} kg` : 'No weight data', icon: Scale, color: progress.change <= 0 ? '#3de1b0' : '#fb923c' },
      { label: 'Check-ins', value: formatNumber(progress.records), sub: 'Body records', icon: CalendarRange, color: '#94a3b8' },
    ];
  }, [summary, totals, nutrition, progress]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Your data, your proof"
        title="Reports & export"
        description="Build a clean summary of any period, then download it as CSV or a branded PDF."
        actions={
          <Button icon={FileText} onClick={downloadPdf} disabled={!summary}>
            Download PDF
          </Button>
        }
      />

      <div className="card card-pad">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => applyPreset(preset.value)}
                className={`btn btn-sm ${range === preset.value ? 'btn-primary' : 'btn-secondary'}`}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 flex-1 gap-3 sm:grid-cols-[1fr_1fr_auto] lg:max-w-xl">
            <Input label="From" type="date" value={from} max={to} onChange={(event) => { setFrom(event.target.value); setRange(null); }} />
            <Input label="To" type="date" value={to} min={from} max={todayKey()} onChange={(event) => { setTo(event.target.value); setRange(null); }} />
            <div className="flex items-end">
              <Button variant="secondary" icon={loading ? Loader2 : RefreshCw} onClick={load} disabled={loading}>
                Apply
              </Button>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <PageSkeleton />
      ) : error ? (
        <div className="card card-pad py-12 text-center">
          <p className="font-medium text-ink">{error}</p>
          <Button className="mt-4" variant="secondary" icon={RefreshCw} onClick={load}>Try again</Button>
        </div>
      ) : !summary || summary.workouts.length === 0 ? (
        <EmptyState
          icon={FileSpreadsheet}
          title="Nothing to report for this period"
          description="Log some workouts or widen the date range, then come back for the full picture."
          actionLabel="Log a workout"
          actionTo="/workouts?new=1"
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {metrics.map((metric) => (
              <div key={metric.label} className="card card-pad">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{metric.label}</p>
                    <p className="mt-2 font-display text-xl font-bold text-ink sm:text-2xl">{metric.value}</p>
                    <p className="mt-0.5 text-[11px] text-muted">{metric.sub}</p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: `${metric.color}18`, color: metric.color }}>
                    <metric.icon className="h-4 w-4" />
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="card overflow-hidden">
            <div className="flex flex-col gap-2 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="section-title text-base">Workout detail</h2>
                <p className="mt-0.5 text-xs text-muted">
                  {formatDate(summary.range.from)} – {formatDate(summary.range.to)} · {summary.workouts.length} sessions
                </p>
              </div>
              <Badge color="#c8f751" dot>Ready to share</Badge>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-[10px] uppercase tracking-[0.12em] text-muted">
                    <th className="px-5 py-3 font-semibold">Date</th>
                    <th className="px-3 py-3 font-semibold">Workout</th>
                    <th className="px-3 py-3 font-semibold">Category</th>
                    <th className="px-3 py-3 text-right font-semibold">Duration</th>
                    <th className="px-3 py-3 text-right font-semibold">Calories</th>
                    <th className="px-5 py-3 text-right font-semibold">Volume</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {summary.workouts.map((workout, index) => {
                    const meta = CATEGORY_META[workout.category] || CATEGORY_META.other;
                    return (
                      <tr key={`${workout.date}-${index}`} className="transition hover:bg-elevated/60">
                        <td className="whitespace-nowrap px-5 py-3 text-xs text-muted">{formatDate(workout.date, 'MMM d, yyyy')}</td>
                        <td className="max-w-[240px] truncate px-3 py-3 font-medium text-ink">{workout.title}</td>
                        <td className="px-3 py-3">
                          <Badge color={meta.color}>{meta.label}</Badge>
                        </td>
                        <td className="px-3 py-3 text-right text-muted">{formatDuration(workout.durationMin)}</td>
                        <td className="px-3 py-3 text-right text-muted">{formatNumber(workout.caloriesBurned)}</td>
                        <td className="px-5 py-3 text-right font-semibold text-ink">{formatVolume(workout.volume)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-end justify-between">
              <div>
                <h2 className="section-title text-base">Export your data</h2>
                <p className="mt-0.5 text-xs text-muted">CSV for spreadsheets, PDF for coaches and keepsakes.</p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {EXPORTS.map((item) => (
                <div key={item.type} className="card card-pad flex flex-col">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: `${item.color}18`, color: item.color }}>
                    <item.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-display text-base font-semibold text-ink">{item.title}</h3>
                  <p className="mt-1 flex-1 text-xs leading-relaxed text-muted">{item.description}</p>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="mt-4 w-full"
                    icon={exporting === item.type ? Loader2 : Download}
                    loading={exporting === item.type}
                    onClick={() => downloadCsv(item.type)}
                  >
                    Download CSV
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div className="card card-pad flex flex-col gap-4 border-brand/20 bg-brand/[0.04] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/15 text-brand"><FileText className="h-5 w-5" /></span>
              <div>
                <p className="font-display text-sm font-semibold text-ink">Branded PDF report</p>
                <p className="text-xs text-muted">A polished one-page summary for your coach, physio or future self.</p>
              </div>
            </div>
            <Button icon={Download} onClick={downloadPdf}>Generate PDF</Button>
          </div>
        </>
      )}
    </div>
  );
}
