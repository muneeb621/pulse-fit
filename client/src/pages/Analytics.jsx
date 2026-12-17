import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  CalendarDays,
  Dumbbell,
  Flame,
  HeartPulse,
  LineChart,
  Loader2,
  RefreshCw,
  Salad,
  Scale,
  Sparkles,
  Target,
  Timer,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Tabs from '../components/ui/Tabs';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { PageSkeleton } from '../components/ui/Skeleton';
import { BarsChart, DonutChart, MultiLineChart, TrendArea } from '../components/charts/Charts';
import { analyticsApi } from '../api/endpoints';
import { apiError } from '../api';
import { CATEGORY_META, RANGE_OPTIONS } from '../utils/constants';
import { CATEGORY_ICONS } from '../utils/icons';
import { formatDuration, formatNumber, formatVolume } from '../utils/format';
import { usePageTitle } from '../hooks/usePageTitle';

const MEASUREMENT_LABELS = {
  chest: 'Chest',
  waist: 'Waist',
  hips: 'Hips',
  arms: 'Arms',
  thighs: 'Thighs',
  shoulders: 'Shoulders',
  neck: 'Neck',
};

const MEASUREMENT_COLORS = ['#c8f751', '#3de1b0', '#a78bfa', '#fb923c', '#38bdf8', '#f472b6', '#94a3b8'];

function Metric({ icon: Icon, label, value, sub, accent = '#c8f751' }) {
  return (
    <div className="card card-pad">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{label}</p>
          <p className="mt-2 font-display text-2xl font-bold text-ink">{value}</p>
          {sub && <p className="mt-1 text-[11px] text-muted">{sub}</p>}
        </div>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: `${accent}18`, color: accent }}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
}

export default function Analytics() {
  usePageTitle('Analytics');
  const [tab, setTab] = useState('workouts');
  const [range, setRange] = useState(30);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [workouts, nutrition, progress] = await Promise.all([
        analyticsApi.workouts(range),
        analyticsApi.nutrition(range),
        analyticsApi.progress(Math.max(range, 30)),
      ]);
      setData({
        workouts: workouts.data.data,
        nutrition: nutrition.data.data,
        progress: progress.data.data,
      });
    } catch (err) {
      setError(apiError(err, 'Could not load your analytics.'));
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading && !data) return <PageSkeleton />;

  if (error && !data) {
    return (
      <div className="card card-pad py-16 text-center">
        <p className="font-medium text-ink">{error}</p>
        <Button className="mt-4" variant="secondary" icon={RefreshCw} onClick={load}>Try again</Button>
      </div>
    );
  }

  const workouts = data?.workouts;
  const nutrition = data?.nutrition;
  const progress = data?.progress;
  const hasWorkouts = (workouts?.totals?.sessions || 0) > 0;
  const hasNutrition = (nutrition?.totals?.entries || 0) > 0;
  const hasProgress = (progress?.summary?.records || 0) > 0;

  const measurementKeys = (progress?.measurements || []).length
    ? Object.keys(MEASUREMENT_LABELS).filter((key) => progress.measurements.some((row) => row[key] !== undefined))
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="The bigger picture"
        title="Analytics"
        description="Patterns, personal records and progress — everything your logged data has been trying to tell you."
        actions={
          <div className="flex items-center gap-2">
            {loading && <Loader2 className="h-4 w-4 animate-spin text-brand" aria-label="Refreshing" />}
            <Tabs items={RANGE_OPTIONS} value={range} onChange={setRange} />
          </div>
        }
      />

      <Tabs
        variant="underline"
        items={[
          { value: 'workouts', label: 'Training', count: workouts?.totals?.sessions },
          { value: 'nutrition', label: 'Nutrition', count: nutrition?.totals?.entries },
          { value: 'progress', label: 'Body', count: progress?.summary?.records },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === 'workouts' && (
        <>
          {!hasWorkouts ? (
            <EmptyState
              icon={Dumbbell}
              title={`No workouts in the last ${range} days`}
              description="Log a session or widen the date range to unlock training analytics."
              actionLabel="Log a workout"
              actionTo="/workouts?new=1"
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                <Metric icon={Dumbbell} label="Sessions" value={formatNumber(workouts.totals.sessions)} sub={`${workouts.totals.activeDays} active days`} />
                <Metric icon={Timer} label="Training time" value={formatDuration(workouts.totals.minutes)} sub={`${workouts.totals.avgSessionMin} min avg`} accent="#3de1b0" />
                <Metric icon={TrendingUp} label="Volume lifted" value={formatVolume(workouts.totals.volume)} sub="Sets × reps × weight" accent="#a78bfa" />
                <Metric icon={Flame} label="Calories burned" value={formatNumber(workouts.totals.calories)} sub="Across all sessions" accent="#fb923c" />
              </div>

              <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
                <div className="card card-pad xl:col-span-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="section-title text-base">Training frequency</h2>
                      <p className="mt-0.5 text-xs text-muted">Sessions per day over the last {range} days</p>
                    </div>
                    <Badge color="#c8f751" dot>{workouts.totals.sessions} sessions</Badge>
                  </div>
                  <div className="mt-5">
                    <BarsChart
                      data={workouts.frequency}
                      xKey="label"
                      height={280}
                      series={[
                        { key: 'sessions', name: 'Sessions', color: '#c8f751' },
                      ]}
                      valueFormatter={(value) => `${value}`}
                    />
                  </div>
                </div>

                <div className="card card-pad">
                  <h2 className="section-title text-base">Discipline mix</h2>
                  <p className="mt-0.5 text-xs text-muted">Sessions by category</p>
                  <div className="mt-5">
                    <DonutChart
                      data={workouts.categories.map((item) => ({ ...item, name: CATEGORY_META[item.name]?.label || item.name }))}
                      height={220}
                      centerValue={formatNumber(workouts.totals.sessions)}
                      centerLabel="sessions"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="card card-pad">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="section-title text-base">Most-trained exercises</h2>
                      <p className="mt-0.5 text-xs text-muted">Frequency and best weight</p>
                    </div>
                    <Activity className="h-4 w-4 text-brand" />
                  </div>
                  {workouts.topExercises.length === 0 ? (
                    <p className="mt-4 rounded-xl border border-dashed border-line px-3 py-6 text-center text-xs text-muted">
                      Add exercises to your workouts to see the breakdown.
                    </p>
                  ) : (
                    <ul className="mt-4 space-y-2">
                      {workouts.topExercises.map((exercise, index) => (
                        <li key={exercise.name} className="flex items-center gap-3 rounded-xl border border-line bg-elevated px-3 py-2.5">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-[11px] font-bold text-brand">{index + 1}</span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-ink">{exercise.name}</p>
                            <p className="text-[11px] text-muted">{exercise.sessions} sessions · {formatVolume(exercise.totalVolume)} total</p>
                          </div>
                          <span className="shrink-0 text-xs font-semibold text-ink">{formatNumber(exercise.bestWeight)} kg</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="card card-pad">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="section-title text-base">Personal records</h2>
                      <p className="mt-0.5 text-xs text-muted">Heaviest logged set per exercise</p>
                    </div>
                    <Trophy className="h-4 w-4 text-ember" />
                  </div>
                  {workouts.personalRecords.length === 0 ? (
                    <p className="mt-4 rounded-xl border border-dashed border-line px-3 py-6 text-center text-xs text-muted">
                      Log weights on your exercises to unlock PR tracking.
                    </p>
                  ) : (
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      {workouts.personalRecords.map((record) => (
                        <div key={record.name} className="rounded-xl border border-line bg-elevated p-3">
                          <p className="truncate text-[11px] text-muted">{record.name}</p>
                          <p className="mt-1 font-display text-lg font-bold text-ink">{formatNumber(record.weight)} <span className="text-[11px] font-medium text-muted">kg</span></p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </>
      )}

      {tab === 'nutrition' && (
        <>
          {!hasNutrition ? (
            <EmptyState
              icon={Salad}
              title={`No nutrition logged in the last ${range} days`}
              description="Log meals to reveal calorie balance, macro splits and your most-eaten foods."
              actionLabel="Add food"
              actionTo="/nutrition?new=1"
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                <Metric icon={Flame} label="Avg. daily calories" value={formatNumber(nutrition.averages.calories)} sub={`${nutrition.totals.loggedDays} logged days`} accent="#fb923c" />
                <Metric icon={Zap} label="Protein avg." value={`${formatNumber(nutrition.averages.protein)}g`} sub="Per logged day" />
                <Metric icon={Target} label="Carb avg." value={`${formatNumber(nutrition.averages.carbs)}g`} sub="Per logged day" accent="#3de1b0" />
                <Metric icon={Activity} label="Fat avg." value={`${formatNumber(nutrition.averages.fat)}g`} sub="Per logged day" accent="#a78bfa" />
              </div>

              <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
                <div className="card card-pad xl:col-span-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="section-title text-base">Calories & macros</h2>
                      <p className="mt-0.5 text-xs text-muted">Daily intake over the last {range} days</p>
                    </div>
                    <Badge color="#fb923c" dot>{formatNumber(nutrition.totals.calories)} kcal total</Badge>
                  </div>
                  <div className="mt-5">
                    <TrendArea
                      data={nutrition.daily}
                      xKey="label"
                      height={280}
                      series={[{ key: 'calories', name: 'Calories', color: '#fb923c' }]}
                      valueFormatter={(value) => `${Math.round(value)}`}
                    />
                  </div>
                </div>

                <div className="card card-pad">
                  <h2 className="section-title text-base">Macro split</h2>
                  <p className="mt-0.5 text-xs text-muted">Share of total calories</p>
                  <div className="mt-5">
                    <DonutChart
                      data={[
                        { name: 'Protein', value: nutrition.macroSplit.protein },
                        { name: 'Carbs', value: nutrition.macroSplit.carbs },
                        { name: 'Fat', value: nutrition.macroSplit.fat },
                      ]}
                      height={220}
                      colors={['#c8f751', '#3de1b0', '#a78bfa']}
                      centerValue={`${formatNumber(nutrition.macroTotals.protein)}g`}
                      centerLabel="protein total"
                      valueFormatter={(value) => `${value}%`}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="card card-pad">
                  <h2 className="section-title text-base">Calories by meal</h2>
                  <p className="mt-0.5 text-xs text-muted">Where your energy comes from</p>
                  <div className="mt-5">
                    <DonutChart
                      data={nutrition.mealDistribution}
                      height={220}
                      colors={['#fb923c', '#c8f751', '#a78bfa', '#3de1b0']}
                      centerValue={formatNumber(nutrition.averages.calories)}
                      centerLabel="avg / day"
                    />
                  </div>
                </div>

                <div className="card card-pad">
                  <h2 className="section-title text-base">Most-logged foods</h2>
                  <p className="mt-0.5 text-xs text-muted">Your reliable staples</p>
                  {nutrition.topFoods.length === 0 ? (
                    <p className="mt-4 rounded-xl border border-dashed border-line px-3 py-6 text-center text-xs text-muted">No foods logged yet.</p>
                  ) : (
                    <ul className="mt-4 space-y-2">
                      {nutrition.topFoods.map((food, index) => (
                        <li key={food.name} className="flex items-center gap-3 rounded-xl border border-line bg-elevated px-3 py-2.5">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-ember/10 text-[11px] font-bold text-ember">{index + 1}</span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-ink">{food.name}</p>
                            <p className="text-[11px] text-muted">{food.count} times logged</p>
                          </div>
                          <span className="shrink-0 text-xs font-semibold text-ink">{formatNumber(food.calories)} kcal</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </>
          )}
        </>
      )}

      {tab === 'progress' && (
        <>
          {!hasProgress ? (
            <EmptyState
              icon={Scale}
              title="No body data yet"
              description="Log your weight and measurements to see how your body is responding to training."
              actionLabel="Log a check-in"
              actionTo="/progress?new=1"
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                <Metric icon={Scale} label="Start weight" value={progress.summary.startWeight ? `${progress.summary.startWeight} kg` : '—'} sub="First record in range" accent="#3de1b0" />
                <Metric icon={TrendingUp} label="Current weight" value={progress.summary.currentWeight ? `${progress.summary.currentWeight} kg` : '—'} sub="Latest record" />
                <Metric icon={BarChart3} label="Net change" value={`${progress.summary.change > 0 ? '+' : ''}${progress.summary.change ?? 0} kg`} sub={`Over ${progress.range.days} days`} accent={progress.summary.change <= 0 ? '#3de1b0' : '#fb923c'} />
                <Metric icon={HeartPulse} label="Body fat" value={progress.summary.latestBodyFat ? `${progress.summary.latestBodyFat}%` : '—'} sub="Latest estimate" accent="#a78bfa" />
              </div>

              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                <div className="card card-pad">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="section-title text-base">Weight trend</h2>
                      <p className="mt-0.5 text-xs text-muted">The signal, not the daily noise</p>
                    </div>
                    <LineChart className="h-4 w-4 text-aqua" />
                  </div>
                  {progress.weight.length ? (
                    <div className="mt-5">
                      <TrendArea
                        data={progress.weight}
                        xKey="label"
                        height={280}
                        series={[{ key: 'weightKg', name: 'Weight', color: '#3de1b0' }]}
                        valueFormatter={(value) => `${value} kg`}
                      />
                    </div>
                  ) : (
                    <EmptyState compact icon={Scale} title="No weight data" description="Add weight to your check-ins to see this chart." className="mt-4 border-0" />
                  )}
                </div>

                <div className="card card-pad">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="section-title text-base">Measurements</h2>
                      <p className="mt-0.5 text-xs text-muted">Change over the selected range</p>
                    </div>
                    <Sparkles className="h-4 w-4 text-violet" />
                  </div>
                  {measurementKeys.length ? (
                    <div className="mt-5">
                      <MultiLineChart
                        data={progress.measurements}
                        xKey="label"
                        height={280}
                        series={measurementKeys.map((key, index) => ({
                          key,
                          name: MEASUREMENT_LABELS[key],
                          color: MEASUREMENT_COLORS[index % MEASUREMENT_COLORS.length],
                        }))}
                        valueFormatter={(value) => `${value} cm`}
                      />
                    </div>
                  ) : (
                    <EmptyState compact icon={Activity} title="No measurements" description="Log chest, waist or arm measurements to compare." className="mt-4 border-0" />
                  )}
                </div>
              </div>

              <div className="card card-pad">
                <h2 className="section-title text-base">Performance metrics</h2>
                <p className="mt-0.5 text-xs text-muted">Latest values and the change across the range</p>
                {progress.performance.length === 0 ? (
                  <p className="mt-4 rounded-xl border border-dashed border-line px-3 py-6 text-center text-xs text-muted">
                    No performance metrics logged. Add them to your check-ins to track strength and endurance.
                  </p>
                ) : (
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {progress.performance.map((metric) => {
                      const first = metric.history[0]?.value;
                      const delta = first !== undefined && metric.value !== undefined ? Math.round((metric.value - first) * 10) / 10 : 0;
                      return (
                        <div key={metric.label} className="rounded-xl border border-line bg-elevated p-4">
                          <p className="text-xs font-medium text-muted">{metric.label}</p>
                          <p className="mt-1 font-display text-xl font-bold text-ink">
                            {formatNumber(metric.value)} <span className="text-xs font-medium text-muted">{metric.unit}</span>
                          </p>
                          <p className={`mt-1 text-[11px] font-semibold ${delta >= 0 ? 'text-aqua' : 'text-ember'}`}>
                            {delta > 0 ? '+' : ''}{delta} {metric.unit} vs first
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
