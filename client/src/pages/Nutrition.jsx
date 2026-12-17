import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Droplets,
  Flame,
  Minus,
  Pencil,
  Plus,
  RefreshCw,
  Salad,
  Trash2,
  Utensils,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import ProgressRing from '../components/ui/ProgressRing';
import { CardSkeleton } from '../components/ui/Skeleton';
import AddFoodModal from '../components/nutrition/AddFoodModal';
import { nutritionApi } from '../api/endpoints';
import { apiError } from '../api';
import { MEAL_META } from '../utils/constants';
import { MEAL_ICONS } from '../utils/icons';
import {
  formatDate,
  formatNumber,
  percent,
  shiftDateKey,
  todayKey,
} from '../utils/format';
import { usePageTitle } from '../hooks/usePageTitle';

function MacroBar({ label, value, target, color }) {
  const pct = percent(value, target);
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5 font-medium text-ink">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
          {label}
        </span>
        <span className="text-muted">
          <span className="font-semibold text-ink">{Math.round(value)}g</span> / {target}g
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-elevated">
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

export default function Nutrition() {
  usePageTitle('Nutrition');
  const [searchParams, setSearchParams] = useSearchParams();
  const [date, setDate] = useState(todayKey());
  const [data, setData] = useState(null);
  const [presets, setPresets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editor, setEditor] = useState({ open: false, entry: null, mealType: 'breakfast' });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [waterSaving, setWaterSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data: res } = await nutritionApi.day(date);
      setData(res.data);
    } catch (err) {
      setError(apiError(err, 'Could not load your nutrition log.'));
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    nutritionApi.presets().then(({ data: res }) => setPresets(res.data.presets)).catch(() => {});
  }, []);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditor({ open: true, entry: null, mealType: 'breakfast' });
      const next = new URLSearchParams(searchParams);
      next.delete('new');
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const updateWater = async (delta) => {
    if (!data || waterSaving) return;
    const next = Math.max(0, Math.min(15000, data.waterMl + delta));
    if (next === data.waterMl) return;
    setWaterSaving(true);
    const previous = data.waterMl;
    setData((current) => ({ ...current, waterMl: next }));
    try {
      await nutritionApi.setWater({ date, waterMl: next });
    } catch (err) {
      setData((current) => ({ ...current, waterMl: previous }));
      toast.error(apiError(err, 'Could not update water.'));
    } finally {
      setWaterSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await nutritionApi.remove(deleteTarget._id);
      toast.success('Entry removed.');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(apiError(err, 'Could not remove entry.'));
    } finally {
      setDeleting(false);
    }
  };

  const totals = data?.totals || { calories: 0, protein: 0, carbs: 0, fat: 0 };
  const targets = data?.targets || { calories: 2000, protein: 140, carbs: 220, fat: 65, waterMl: 2500 };
  const remaining = Math.max(0, Math.round(targets.calories - totals.calories));
  const isToday = date === todayKey();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fuel your training"
        title="Nutrition"
        description="Track meals, calories, macros and hydration — with targets calculated from your profile."
        actions={
          <Button icon={Plus} onClick={() => setEditor({ open: true, entry: null, mealType: 'breakfast' })}>
            Add food
          </Button>
        }
      />

      <div className="card card-pad flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setDate((current) => shiftDateKey(current, -1))} className="btn-icon" aria-label="Previous day">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <input
            type="date"
            value={date}
            max={todayKey()}
            onChange={(event) => event.target.value && setDate(event.target.value)}
            className="input w-auto py-2"
            aria-label="Select date"
          />
          <button type="button" onClick={() => setDate((current) => shiftDateKey(current, 1))} className="btn-icon" aria-label="Next day" disabled={isToday}>
            <ChevronRight className="h-4 w-4" />
          </button>
          {!isToday && (
            <Button variant="secondary" size="sm" onClick={() => setDate(todayKey())}>Today</Button>
          )}
        </div>
        <p className="text-xs text-muted">
          {formatDate(date, 'EEEE, MMMM d, yyyy')} · {data?.entries?.length || 0} food {data?.entries?.length === 1 ? 'entry' : 'entries'}
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2"><CardSkeleton rows={4} /></div>
          <CardSkeleton rows={3} />
        </div>
      ) : error ? (
        <div className="card card-pad py-12 text-center">
          <p className="font-medium text-ink">{error}</p>
          <Button className="mt-4" variant="secondary" icon={RefreshCw} onClick={load}>Try again</Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="card card-pad lg:col-span-2">
              <div className="flex flex-col items-center gap-6 sm:flex-row">
                <ProgressRing value={percent(totals.calories, targets.calories)} size={160} stroke={11} color="#c8f751" label="calories">
                  <span className="font-display text-2xl font-bold text-ink">{formatNumber(totals.calories)}</span>
                  <span className="text-[10px] uppercase tracking-wide text-muted">of {formatNumber(targets.calories)}</span>
                  <span className="mt-0.5 text-[10px] font-semibold text-brand">{formatNumber(remaining)} left</span>
                </ProgressRing>

                <div className="w-full flex-1 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">Daily intake</p>
                      <p className="mt-1 font-display text-lg font-bold text-ink">{formatNumber(totals.calories)} kcal</p>
                    </div>
                    <span className="chip"><Flame className="h-3.5 w-3.5 text-ember" /> {Math.round(percent(totals.calories, targets.calories))}% of target</span>
                  </div>
                  <MacroBar label="Protein" value={totals.protein} target={targets.protein} color="#c8f751" />
                  <MacroBar label="Carbs" value={totals.carbs} target={targets.carbs} color="#3de1b0" />
                  <MacroBar label="Fat" value={totals.fat} target={targets.fat} color="#a78bfa" />
                  <p className="text-[11px] text-muted">
                    Targets adapt to your body profile, activity level and goal. Update them in Settings.
                  </p>
                </div>
              </div>
            </div>

            <div className="card card-pad">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-400/10 text-sky-400">
                    <Droplets className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-display text-sm font-semibold text-ink">Hydration</p>
                    <p className="text-[11px] text-muted">{(data.waterMl / 1000).toFixed(1)} L of {(targets.waterMl / 1000).toFixed(1)} L</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-sky-400">{percent(data.waterMl, targets.waterMl)}%</span>
              </div>

              <div className="mt-5 h-3 overflow-hidden rounded-full bg-elevated">
                <div className="h-full rounded-full bg-gradient-to-r from-sky-400 to-aqua transition-all duration-500" style={{ width: `${percent(data.waterMl, targets.waterMl)}%` }} />
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2">
                <button type="button" onClick={() => updateWater(-250)} disabled={waterSaving || data.waterMl <= 0} className="btn btn-secondary btn-sm" aria-label="Remove 250 ml">
                  <Minus className="h-3.5 w-3.5" /> 250
                </button>
                <button type="button" onClick={() => updateWater(250)} disabled={waterSaving} className="btn btn-secondary btn-sm">
                  +250 ml
                </button>
                <button type="button" onClick={() => updateWater(500)} disabled={waterSaving} className="btn btn-secondary btn-sm">
                  +500 ml
                </button>
              </div>
              <p className="mt-3 text-center text-[11px] text-muted">
                {data.waterMl >= targets.waterMl ? 'Hydration goal hit. Well done.' : `${((targets.waterMl - data.waterMl) / 1000).toFixed(1)} L to go`}
              </p>
            </div>
          </div>

          {data.entries.length === 0 ? (
            <EmptyState
              icon={Salad}
              title="Nothing logged for this day"
              description="Add your first meal and PulseFit will track calories, macros and your daily balance automatically."
              actionLabel="Add food"
              onAction={() => setEditor({ open: true, entry: null, mealType: 'breakfast' })}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {data.meals.map((meal) => {
                const meta = MEAL_META[meal.type] || MEAL_META.snack;
                const Icon = MEAL_ICONS[meal.type] || Utensils;
                return (
                  <div key={meal.type} className="card flex flex-col overflow-hidden">
                    <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ backgroundColor: `${meta.color}18`, color: meta.color }}>
                          <Icon className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="font-display text-sm font-semibold text-ink">{meta.label}</p>
                          <p className="text-[11px] text-muted">{formatNumber(meal.totals.calories)} kcal · {meal.entries.length} items</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditor({ open: true, entry: null, mealType: meal.type })}
                        className="btn-icon h-8 w-8"
                        aria-label={`Add food to ${meta.label}`}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    {meal.entries.length === 0 ? (
                      <button
                        type="button"
                        onClick={() => setEditor({ open: true, entry: null, mealType: meal.type })}
                        className="m-4 flex items-center justify-center gap-2 rounded-xl border border-dashed border-line px-4 py-6 text-xs text-muted transition hover:border-brand/40 hover:text-ink"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add {meta.label.toLowerCase()}
                      </button>
                    ) : (
                      <div className="divide-y divide-line">
                        {meal.entries.map((entry) => (
                          <div key={entry._id} className="group flex items-start gap-3 px-4 py-3 transition hover:bg-elevated/60">
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-ink">{entry.foodName}</p>
                              <p className="text-[11px] text-muted">
                                {entry.quantity} × {entry.servingSize} · P {formatNumber(entry.protein)}g · C {formatNumber(entry.carbs)}g · F {formatNumber(entry.fat)}g
                              </p>
                            </div>
                            <span className="shrink-0 text-sm font-semibold text-ink">{formatNumber(entry.calories)}</span>
                            <div className="flex shrink-0 items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => setEditor({ open: true, entry, mealType: entry.mealType })}
                                className="rounded-lg p-1.5 text-muted transition hover:bg-surface hover:text-ink"
                                aria-label={`Edit ${entry.foodName}`}
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(entry)}
                                className="rounded-lg p-1.5 text-muted transition hover:bg-surface hover:text-rose-400"
                                aria-label={`Delete ${entry.foodName}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="mt-auto grid grid-cols-4 gap-1 border-t border-line bg-elevated/50 px-4 py-2.5 text-center text-[10px] text-muted">
                      <span><strong className="text-ink">{formatNumber(meal.totals.calories)}</strong> kcal</span>
                      <span><strong className="text-ink">{formatNumber(meal.totals.protein)}g</strong> P</span>
                      <span><strong className="text-ink">{formatNumber(meal.totals.carbs)}g</strong> C</span>
                      <span><strong className="text-ink">{formatNumber(meal.totals.fat)}g</strong> F</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      <AddFoodModal
        open={editor.open}
        entry={editor.entry}
        mealType={editor.mealType}
        date={date}
        presets={presets}
        onClose={() => setEditor({ open: false, entry: null, mealType: 'breakfast' })}
        onSaved={load}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Remove this food entry?"
        description={deleteTarget ? `“${deleteTarget.foodName}” will be removed from ${formatDate(date)}.` : ''}
        confirmLabel="Remove entry"
      />
    </div>
  );
}
