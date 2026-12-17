import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Flame,
  Pencil,
  Plus,
  Search,
  Star,
  Timer,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { CardSkeleton } from '../components/ui/Skeleton';
import { Input, Select } from '../components/ui/Input';
import WorkoutEditor from '../components/workouts/WorkoutEditor';
import { workoutApi } from '../api/endpoints';
import { apiError } from '../api';
import { CATEGORY_META, SORT_OPTIONS } from '../utils/constants';
import { CATEGORY_ICONS } from '../utils/icons';
import { formatDate, formatDuration, formatNumber, formatVolume } from '../utils/format';
import { useDebounce } from '../hooks/useDebounce';
import { usePageTitle } from '../hooks/usePageTitle';

const CATEGORY_OPTIONS = Object.entries(CATEGORY_META).map(([value, meta]) => ({ value, label: meta.label }));

function volumeOf(workout) {
  if (typeof workout.volume === 'number') return workout.volume;
  return (workout.exercises || []).reduce(
    (sum, exercise) => sum + (Number(exercise.sets) || 0) * (Number(exercise.reps) || 0) * (Number(exercise.weight) || 0),
    0
  );
}

export default function Workouts() {
  usePageTitle('Workouts');
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ categories: [], tags: [], total: 0, favorites: 0, weekCount: 0 });
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ q: '', category: '', tag: '', sort: 'newest', favorite: false, page: 1 });
  const debouncedQ = useDebounce(filters.q, 350);

  const [editor, setEditor] = useState({ open: false, workout: null });
  const [selected, setSelected] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await workoutApi.list({
        q: debouncedQ || undefined,
        category: filters.category || undefined,
        tag: filters.tag || undefined,
        sort: filters.sort,
        favorite: filters.favorite ? 'true' : undefined,
        page: filters.page,
        limit: 9,
      });
      setItems(data.data.items);
      setPagination(data.meta || { page: 1, pages: 1, total: data.data.items.length });
    } catch (err) {
      setError(apiError(err, 'Could not load workouts.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedQ, filters.category, filters.tag, filters.sort, filters.favorite, filters.page]);

  const loadMeta = useCallback(async () => {
    try {
      const { data } = await workoutApi.meta();
      setMeta(data.data);
    } catch (_err) {
      /* silent */
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditor({ open: true, workout: null });
      const next = new URLSearchParams(searchParams);
      next.delete('new');
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const setFilter = (field, value) => setFilters((current) => ({ ...current, [field]: value, page: 1 }));

  const hasFilters = Boolean(filters.q || filters.category || filters.tag || filters.favorite || filters.sort !== 'newest');

  const clearFilters = () => setFilters({ q: '', category: '', tag: '', sort: 'newest', favorite: false, page: 1 });

  const onSaved = () => {
    load();
    loadMeta();
  };

  const toggleFavorite = async (workout) => {
    setItems((current) => current.map((item) => (item._id === workout._id ? { ...item, favorite: !item.favorite } : item)));
    try {
      await workoutApi.toggleFavorite(workout._id);
      loadMeta();
    } catch (err) {
      setItems((current) => current.map((item) => (item._id === workout._id ? { ...item, favorite: workout.favorite } : item)));
      toast.error(apiError(err, 'Could not update favourite.'));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await workoutApi.remove(deleteTarget._id);
      toast.success('Workout deleted.');
      setDeleteTarget(null);
      if (selected?._id === deleteTarget._id) setSelected(null);
      load();
      loadMeta();
    } catch (err) {
      toast.error(apiError(err, 'Could not delete workout.'));
    } finally {
      setDeleting(false);
    }
  };

  const stats = useMemo(
    () => [
      { label: 'Total workouts', value: formatNumber(meta.total) },
      { label: 'This week', value: formatNumber(meta.weekCount) },
      { label: 'Favourites', value: formatNumber(meta.favorites) },
    ],
    [meta]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Training log"
        title="Workouts"
        description="Every session, exercise and rep — organised, searchable and ready to analyse."
        actions={<Button icon={Plus} onClick={() => setEditor({ open: true, workout: null })}>New workout</Button>}
      />

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="card px-4 py-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{stat.label}</p>
            <p className="mt-1 font-display text-xl font-bold text-ink sm:text-2xl">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="card card-pad">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.6fr_1fr_1fr_1fr_auto] lg:items-end">
          <Input
            icon={Search}
            placeholder="Search workouts, exercises or tags…"
            value={filters.q}
            onChange={(event) => setFilter('q', event.target.value)}
            aria-label="Search workouts"
          />
          <Select
            value={filters.category}
            onChange={(event) => setFilter('category', event.target.value)}
            options={CATEGORY_OPTIONS}
            placeholder="All categories"
            aria-label="Filter by category"
          />
          <Select
            value={filters.tag}
            onChange={(event) => setFilter('tag', event.target.value)}
            options={(meta.tags || []).map((tag) => ({ value: tag, label: `#${tag}` }))}
            placeholder="All tags"
            aria-label="Filter by tag"
          />
          <Select
            value={filters.sort}
            onChange={(event) => setFilter('sort', event.target.value)}
            options={SORT_OPTIONS}
            aria-label="Sort workouts"
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFilter('favorite', !filters.favorite)}
              className={`btn h-[42px] flex-1 lg:flex-none ${filters.favorite ? 'btn-primary' : 'btn-secondary'}`}
              aria-pressed={filters.favorite}
            >
              <Star className={`h-4 w-4 ${filters.favorite ? 'fill-current' : ''}`} /> Favourites
            </button>
            {hasFilters && (
              <button type="button" onClick={clearFilters} className="btn-icon h-[42px] w-[42px]" aria-label="Clear filters">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <CardSkeleton key={index} rows={3} />
          ))}
        </div>
      ) : error ? (
        <div className="card card-pad py-12 text-center">
          <p className="font-medium text-ink">{error}</p>
          <Button className="mt-4" variant="secondary" onClick={load}>Try again</Button>
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Dumbbell}
          title={hasFilters ? 'No workouts match those filters' : 'Your training log starts here'}
          description={
            hasFilters
              ? 'Try a different keyword, category or tag — or clear the filters to see everything.'
              : 'Log your first session and PulseFit will start building your analytics, streaks and personal records.'
          }
          actionLabel={hasFilters ? 'Clear filters' : 'Log your first workout'}
          onAction={hasFilters ? clearFilters : () => setEditor({ open: true, workout: null })}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {items.map((workout) => {
              const metaInfo = CATEGORY_META[workout.category] || CATEGORY_META.other;
              const Icon = CATEGORY_ICONS[workout.category] || Dumbbell;
              return (
                <article key={workout._id} className="card card-pad card-hover flex flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <Badge color={metaInfo.color} dot>{metaInfo.label}</Badge>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(workout)}
                      className={`transition ${workout.favorite ? 'text-brand' : 'text-muted hover:text-ink'}`}
                      aria-label={workout.favorite ? 'Remove from favourites' : 'Add to favourites'}
                      aria-pressed={workout.favorite}
                    >
                      <Star className={`h-[18px] w-[18px] ${workout.favorite ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <button type="button" onClick={() => setSelected(workout)} className="mt-3 text-left">
                    <div className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: `${metaInfo.color}18`, color: metaInfo.color }}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="line-clamp-2 font-display text-base font-semibold text-ink">{workout.title}</h3>
                        <p className="mt-1 text-[11px] text-muted">
                          {formatDate(workout.performedAt, 'EEE, MMM d')} · {formatDuration(workout.durationMin)}
                        </p>
                      </div>
                    </div>
                  </button>

                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-line bg-elevated p-2.5 text-center">
                    <div>
                      <p className="text-[9px] uppercase tracking-wide text-muted">Volume</p>
                      <p className="mt-0.5 text-xs font-semibold text-ink">{formatVolume(volumeOf(workout))}</p>
                    </div>
                    <div className="border-x border-line">
                      <p className="text-[9px] uppercase tracking-wide text-muted">Burned</p>
                      <p className="mt-0.5 text-xs font-semibold text-ink">{formatNumber(workout.caloriesBurned)}</p>
                    </div>
                    <div>
                      <p className="text-[9px] uppercase tracking-wide text-muted">Exercises</p>
                      <p className="mt-0.5 text-xs font-semibold text-ink">{workout.exercises?.length || 0}</p>
                    </div>
                  </div>

                  {workout.tags?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {workout.tags.slice(0, 4).map((tag) => (
                        <span key={tag} className="chip px-2 py-0.5 text-[10px]">#{tag}</span>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto flex items-center justify-between border-t border-line pt-3">
                    <button type="button" onClick={() => setSelected(workout)} className="text-xs font-semibold text-brand hover:underline">
                      View details
                    </button>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => setEditor({ open: true, workout })} className="btn-icon h-8 w-8" aria-label={`Edit ${workout.title}`}>
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => setDeleteTarget(workout)} className="btn-icon h-8 w-8 hover:border-rose-500/40 hover:text-rose-400" aria-label={`Delete ${workout.title}`}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {pagination.pages > 1 && (
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-muted">
                Page {pagination.page} of {pagination.pages} · {pagination.total} workouts
              </p>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" icon={ChevronLeft} disabled={pagination.page <= 1} onClick={() => setFilters((current) => ({ ...current, page: current.page - 1 }))}>
                  Previous
                </Button>
                <Button variant="secondary" size="sm" iconRight={ChevronRight} disabled={pagination.page >= pagination.pages} onClick={() => setFilters((current) => ({ ...current, page: current.page + 1 }))}>
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      <WorkoutEditor
        open={editor.open}
        workout={editor.workout}
        onClose={() => setEditor({ open: false, workout: null })}
        onSaved={onSaved}
      />

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title}
        description={selected ? `${formatDate(selected.performedAt, 'EEEE, MMM d, yyyy')} · ${CATEGORY_META[selected.category]?.label}` : ''}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelected(null)}>Close</Button>
            <Button icon={Pencil} onClick={() => { setEditor({ open: true, workout: selected }); setSelected(null); }}>Edit workout</Button>
          </>
        }
      >
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ['Duration', formatDuration(selected.durationMin), Timer],
                ['Calories', formatNumber(selected.caloriesBurned), Flame],
                ['Volume', formatVolume(volumeOf(selected)), TrendingUp],
                ['Exercises', `${selected.exercises?.length || 0}`, Dumbbell],
              ].map(([label, value, Icon]) => (
                <div key={label} className="rounded-xl border border-line bg-elevated p-3">
                  <Icon className="h-4 w-4 text-brand" />
                  <p className="mt-2 font-display text-lg font-bold text-ink">{value}</p>
                  <p className="text-[10px] uppercase tracking-wide text-muted">{label}</p>
                </div>
              ))}
            </div>

            {selected.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {selected.tags.map((tag) => <span key={tag} className="chip">#{tag}</span>)}
              </div>
            )}

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted">Exercises</p>
              {selected.exercises?.length ? (
                <div className="divide-y divide-line overflow-hidden rounded-xl border border-line">
                  {selected.exercises.map((exercise, index) => (
                    <div key={`${exercise.name}-${index}`} className="flex flex-col gap-1 bg-elevated px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm font-medium text-ink">{exercise.name}</p>
                        <p className="text-[11px] text-muted">{exercise.muscleGroup || 'General'}{exercise.notes ? ` · ${exercise.notes}` : ''}</p>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted">
                        {exercise.sets > 0 && <span>{exercise.sets} sets</span>}
                        {exercise.reps > 0 && <span>× {exercise.reps} reps</span>}
                        {exercise.weight > 0 && <span className="font-semibold text-ink">@ {exercise.weight} kg</span>}
                        {exercise.distanceKm > 0 && <span>{exercise.distanceKm} km</span>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">No exercises recorded.</p>
              )}
            </div>

            {selected.notes && (
              <div className="rounded-xl border border-line bg-elevated p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">Notes</p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink">{selected.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete this workout?"
        description={deleteTarget ? `“${deleteTarget.title}” will be permanently removed from your training log. This cannot be undone.` : ''}
        confirmLabel="Delete workout"
      />
    </div>
  );
}
