import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  Droplets,
  Dumbbell,
  Flame,
  Goal as GoalIcon,
  Plus,
  RefreshCw,
  Salad,
  Scale,
  Sparkles,
  Target,
  Timer,
  TrendingUp,
  Trophy,
  Utensils,
  Zap,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { dashboardApi } from '../api/endpoints';
import { apiError } from '../api';
import { useAuth } from '../context/AuthContext';
import { usePageTitle } from '../hooks/usePageTitle';
import PageHeader from '../components/ui/PageHeader';
import StatCard from '../components/ui/StatCard';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { PageSkeleton } from '../components/ui/Skeleton';
import ProgressRing from '../components/ui/ProgressRing';
import { BarsChart, DonutChart, TrendArea } from '../components/charts/Charts';
import { CATEGORY_META, GOAL_TYPE_META, MEAL_META, REMINDER_TYPE_META } from '../utils/constants';
import { CATEGORY_ICONS, GOAL_ICONS, MEAL_ICONS, REMINDER_ICONS } from '../utils/icons';
import {
  formatDate,
  formatDuration,
  formatNumber,
  formatRelative,
  formatShortDate,
  formatVolume,
  greeting,
  percent,
} from '../utils/format';

function CardHeader({ title, subtitle, icon: Icon, action, accent = '#c8f751' }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-center gap-3">
        {Icon && (
          <span className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ backgroundColor: `${accent}18`, color: accent }}>
            <Icon className="h-4 w-4" />
          </span>
        )}
        <div>
          <h2 className="section-title text-base">{title}</h2>
          {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

export default function Dashboard() {
  usePageTitle('Dashboard');
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data: res } = await dashboardApi.get();
      setData(res.data);
    } catch (err) {
      setError(apiError(err, 'Could not load your dashboard.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="card card-pad flex flex-col items-center gap-4 py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-400">
          <RefreshCw className="h-5 w-5" />
        </span>
        <div>
          <p className="font-display font-semibold text-ink">We couldn’t load your dashboard</p>
          <p className="mt-1 text-sm text-muted">{error}</p>
        </div>
        <Button onClick={load} icon={RefreshCw}>Try again</Button>
      </div>
    );
  }

  const { today, targets, streak, week, latestProgress, weightChange30d, weeklyActivity, caloriesTrend, goals, recentWorkouts, recentMeals, reminders } = data;

  const waterLitres = (today.waterMl / 1000).toFixed(1);
  const targetLitres = (targets.waterMl / 1000).toFixed(1);
  const macroCalories = today.protein * 4 + today.carbs * 4 + today.fat * 9;
  const macroData = macroCalories
    ? [
        { name: 'Protein', value: today.protein },
        { name: 'Carbs', value: today.carbs },
        { name: 'Fat', value: today.fat },
      ]
    : [];

  const firstName = (user?.name || 'Athlete').split(' ')[0];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={formatDate(new Date(), 'EEEE, MMMM d')}
        title={`${greeting()}, ${firstName}`}
        description={
          streak > 0
            ? `You are on a ${streak}-day streak. Keep the momentum going.`
            : 'Every great week starts with one logged session.'
        }
        actions={
          <>
            <Button to="/nutrition?new=1" as={Link} variant="secondary" icon={Utensils}>Add meal</Button>
            <Button to="/workouts?new=1" as={Link} icon={Plus}>Log workout</Button>
          </>
        }
      />

      <div className="relative overflow-hidden rounded-2xl border border-brand/20 bg-[#080d0a] p-5 text-white sm:p-6">
        <div className="absolute inset-0 bg-hero-glow" aria-hidden="true" />
        <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-brand/15 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-[#06110b]">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand">PulseFit Coach · AI</p>
              <h2 className="mt-1 font-display text-lg font-bold tracking-tight sm:text-xl">Ask your coach about today</h2>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-white/55 sm:text-sm">
                {streak > 0
                  ? `You're on a ${streak}-day streak with ${week.sessions} session${week.sessions === 1 ? '' : 's'} this week. `
                  : `You have ${week.sessions} session${week.sessions === 1 ? '' : 's'} logged this week. `}
                Get a short, personal answer from your live logs — training, nutrition, recovery or goals.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/40">
                {['Live data', '30 evidence guides', 'Groq → OpenRouter → rules'].map((item) => (
                  <span key={item} className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <Button as={Link} to="/coach" variant="gradient" icon={Sparkles} iconRight={ArrowRight} className="shrink-0">
            Open AI Coach
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          icon={Flame}
          label="Calories in"
          value={`${formatNumber(today.caloriesIn)}`}
          sub={`of ${formatNumber(targets.calories)} kcal target`}
          accent="#fb923c"
          progress={percent(today.caloriesIn, targets.calories)}
          to="/nutrition"
        />
        <StatCard
          icon={Zap}
          label="Calories burned"
          value={`${formatNumber(today.caloriesOut)}`}
          sub={today.workouts ? `${today.workouts} session${today.workouts > 1 ? 's' : ''} today` : 'No sessions yet today'}
          accent="#c8f751"
          to="/workouts"
        />
        <StatCard
          icon={Droplets}
          label="Hydration"
          value={`${waterLitres} L`}
          sub={`of ${targetLitres} L goal`}
          accent="#38bdf8"
          progress={percent(today.waterMl, targets.waterMl)}
          to="/nutrition"
        />
        <StatCard
          icon={Trophy}
          label="Current streak"
          value={`${streak} day${streak === 1 ? '' : 's'}`}
          sub={`${week.sessions} sessions this week`}
          accent="#a78bfa"
          to="/analytics"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <div className="card card-pad">
            <CardHeader
              title="Weekly training"
              subtitle={`${week.sessions} sessions · ${formatDuration(week.minutes)} · ${formatVolume(week.volume)} volume`}
              icon={Dumbbell}
              action={
                <Link to="/analytics" className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline">
                  Analytics <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
            {weeklyActivity.some((day) => day.sessions > 0) ? (
              <div className="mt-5">
                <BarsChart
                  data={weeklyActivity}
                  xKey="label"
                  height={230}
                  series={[{ key: 'sessions', name: 'Sessions', color: '#c8f751' }]}
                  valueFormatter={(value) => `${value}`}
                />
              </div>
            ) : (
              <EmptyState
                compact
                icon={Dumbbell}
                title="No workouts this week"
                description="Log your first session to start building momentum."
                actionLabel="Log a workout"
                actionTo="/workouts?new=1"
                className="mt-5 border-0 bg-elevated"
              />
            )}
          </div>

          <div className="card card-pad">
            <CardHeader
              title="Calorie balance"
              subtitle={`${formatNumber(today.caloriesIn)} in · ${formatNumber(today.caloriesOut)} out today`}
              icon={Flame}
              accent="#fb923c"
              action={
                <span className="chip">
                  Target {formatNumber(targets.calories)}
                </span>
              }
            />
            <div className="mt-5">
              <TrendArea
                data={caloriesTrend}
                xKey="label"
                height={240}
                series={[
                  { key: 'calories', name: 'Intake', color: '#fb923c' },
                  { key: 'burned', name: 'Burned', color: '#3de1b0' },
                ]}
                referenceLine={{ value: targets.calories, label: 'Target', color: '#c8f751' }}
                valueFormatter={(value) => `${Math.round(value)}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="card card-pad">
              <CardHeader
                title="Recent workouts"
                icon={Dumbbell}
                action={
                  <Link to="/workouts" className="text-xs font-semibold text-brand hover:underline">View all</Link>
                }
              />
              <div className="mt-4 space-y-2">
                {recentWorkouts.length === 0 ? (
                  <EmptyState compact icon={Dumbbell} title="No workouts yet" description="Your logged sessions will show up here." className="border-0" />
                ) : (
                  recentWorkouts.slice(0, 4).map((workout) => {
                    const meta = CATEGORY_META[workout.category] || CATEGORY_META.other;
                    const Icon = CATEGORY_ICONS[workout.category] || Dumbbell;
                    return (
                      <Link key={workout._id} to="/workouts" className="flex items-center gap-3 rounded-xl border border-line bg-elevated p-2.5 transition hover:border-brand/30">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: `${meta.color}18`, color: meta.color }}>
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-ink">{workout.title}</p>
                          <p className="text-[11px] text-muted">
                            {formatShortDate(workout.performedAt)} · {formatDuration(workout.durationMin)} · {formatNumber(workout.caloriesBurned)} kcal
                          </p>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-muted" />
                      </Link>
                    );
                  })
                )}
              </div>
            </div>

            <div className="card card-pad">
              <CardHeader
                title="Recent meals"
                icon={Salad}
                accent="#fb923c"
                action={<Link to="/nutrition" className="text-xs font-semibold text-brand hover:underline">View all</Link>}
              />
              <div className="mt-4 space-y-2">
                {recentMeals.length === 0 ? (
                  <EmptyState compact icon={Salad} title="Nothing logged yet" description="Add your first meal to track your macros." className="border-0" />
                ) : (
                  recentMeals.slice(0, 4).map((meal) => {
                    const meta = MEAL_META[meal.mealType] || MEAL_META.snack;
                    const Icon = MEAL_ICONS[meal.mealType] || Salad;
                    return (
                      <Link key={meal._id} to="/nutrition" className="flex items-center gap-3 rounded-xl border border-line bg-elevated p-2.5 transition hover:border-brand/30">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: `${meta.color}18`, color: meta.color }}>
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-ink">{meal.foodName}</p>
                          <p className="text-[11px] capitalize text-muted">
                            {meal.mealType} · {formatDate(meal.date, 'MMM d')} · {formatNumber(meal.calories)} kcal
                          </p>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-muted" />
                      </Link>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card card-pad">
            <CardHeader title="Today’s macros" subtitle={`${formatNumber(today.caloriesIn)} of ${formatNumber(targets.calories)} kcal`} icon={Target} accent="#3de1b0" />
            {macroData.length ? (
              <div className="mt-4">
                <DonutChart
                  data={macroData}
                  height={210}
                  colors={['#c8f751', '#3de1b0', '#a78bfa']}
                  centerValue={formatNumber(today.caloriesIn)}
                  centerLabel="kcal today"
                  valueFormatter={(value) => `${Math.round(value)}g`}
                />
                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-line pt-3 text-center">
                  {[
                    ['Protein', today.protein, targets.protein, '#c8f751'],
                    ['Carbs', today.carbs, targets.carbs, '#3de1b0'],
                    ['Fat', today.fat, targets.fat, '#a78bfa'],
                  ].map(([label, value, target, color]) => (
                    <div key={label}>
                      <p className="text-[10px] uppercase tracking-wide text-muted">{label}</p>
                      <p className="mt-0.5 text-xs font-semibold" style={{ color }}>
                        {Math.round(value)}<span className="font-normal text-muted">/{target}g</span>
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <EmptyState compact icon={Utensils} title="No meals logged" description="Log a meal to see your macro split." actionLabel="Add meal" actionTo="/nutrition?new=1" className="mt-4 border-0" />
            )}
          </div>

          <div className="card card-pad">
            <CardHeader
              title="Active goals"
              icon={GoalIcon}
              accent="#a78bfa"
              action={<Link to="/goals" className="text-xs font-semibold text-brand hover:underline">Manage</Link>}
            />
            <div className="mt-4 space-y-2">
              {goals.length === 0 ? (
                <EmptyState compact icon={GoalIcon} title="No active goals" description="Set a target to give your training direction." actionLabel="Create goal" actionTo="/goals?new=1" className="border-0" />
              ) : (
                goals.map((goal) => {
                  const meta = GOAL_TYPE_META[goal.type] || GOAL_TYPE_META.custom;
                  const pct = goal.progressPct || 0;
                  return (
                    <Link key={goal._id} to="/goals" className="flex items-center gap-3 rounded-xl border border-line bg-elevated p-2.5 transition hover:border-brand/30">
                      <ProgressRing value={pct} size={44} stroke={5} color={meta.color}>
                        <span className="text-[9px] font-bold text-ink">{pct}%</span>
                      </ProgressRing>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink">{goal.title}</p>
                        <p className="text-[11px] text-muted">
                          {formatNumber(goal.currentValue)} / {formatNumber(goal.targetValue)} {goal.unit}
                          {goal.deadline ? ` · ${formatDate(goal.deadline, 'MMM d')}` : ''}
                        </p>
                      </div>
                    </Link>
                  );
                })
              )}
            </div>
          </div>

          <div className="card card-pad">
            <CardHeader
              title="Latest check-in"
              icon={Scale}
              accent="#3de1b0"
              action={<Link to="/progress" className="text-xs font-semibold text-brand hover:underline">Details</Link>}
            />
            {latestProgress ? (
              <div className="mt-4">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="font-display text-3xl font-bold text-ink">{latestProgress.weightKg ?? '—'} <span className="text-base font-medium text-muted">kg</span></p>
                    <p className="mt-1 text-xs text-muted">{formatDate(latestProgress.date, 'MMM d, yyyy')}</p>
                  </div>
                  <Badge color={weightChange30d <= 0 ? '#3de1b0' : '#fb923c'}>
                    {weightChange30d > 0 ? '+' : ''}{weightChange30d} kg / 30d
                  </Badge>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <div className="rounded-xl border border-line bg-elevated p-3">
                    <p className="text-[10px] uppercase tracking-wide text-muted">Body fat</p>
                    <p className="mt-1 text-sm font-semibold text-ink">{latestProgress.bodyFatPct ? `${latestProgress.bodyFatPct}%` : '—'}</p>
                  </div>
                  <div className="rounded-xl border border-line bg-elevated p-3">
                    <p className="text-[10px] uppercase tracking-wide text-muted">Waist</p>
                    <p className="mt-1 text-sm font-semibold text-ink">{latestProgress.measurements?.waist ? `${latestProgress.measurements.waist} cm` : '—'}</p>
                  </div>
                </div>
              </div>
            ) : (
              <EmptyState compact icon={Scale} title="No measurements" description="Log your weight to start the trend." actionLabel="Add check-in" actionTo="/progress?new=1" className="mt-4 border-0" />
            )}
          </div>

          <div className="card card-pad">
            <CardHeader
              title="Today’s reminders"
              icon={Timer}
              accent="#fb923c"
              action={<Link to="/reminders" className="text-xs font-semibold text-brand hover:underline">Edit</Link>}
            />
            <div className="mt-4 space-y-2">
              {reminders.length === 0 ? (
                <p className="rounded-xl border border-line bg-elevated px-3 py-4 text-center text-xs text-muted">
                  No reminders scheduled for today.
                </p>
              ) : (
                reminders.map((reminder) => {
                  const meta = REMINDER_TYPE_META[reminder.type] || REMINDER_TYPE_META.custom;
                  const Icon = REMINDER_ICONS[reminder.type] || Timer;
                  return (
                    <div key={reminder._id} className="flex items-center gap-3 rounded-xl border border-line bg-elevated p-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: `${meta.color}18`, color: meta.color }}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink">{reminder.title}</p>
                        <p className="text-[11px] text-muted">{reminder.time}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="card card-pad">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-sm font-semibold text-ink">Quick actions</p>
              <p className="text-xs text-muted">Keep the momentum with one tap.</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            {[
              { to: '/workouts?new=1', label: 'Log workout', icon: Dumbbell },
              { to: '/nutrition?new=1', label: 'Add meal', icon: Salad },
              { to: '/progress?new=1', label: 'Log weight', icon: Scale },
              { to: '/goals?new=1', label: 'New goal', icon: Target },
            ].map((action) => (
              <Button key={action.to} as={Link} to={action.to} variant="secondary" size="sm" icon={action.icon}>
                {action.label}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
