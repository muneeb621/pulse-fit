import { useEffect, useState } from 'react';
import { Plus, Trash2, Dumbbell, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import Drawer from '../ui/Drawer';
import Button from '../ui/Button';
import { Input, Select, Textarea } from '../ui/Input';
import { workoutApi } from '../../api/endpoints';
import { apiError, fieldErrors } from '../../api';
import { CATEGORY_META, SORT_OPTIONS } from '../../utils/constants';
import { todayKey } from '../../utils/format';

const CATEGORY_OPTIONS = Object.entries(CATEGORY_META).map(([value, meta]) => ({ value, label: meta.label }));

const blankExercise = () => ({ name: '', muscleGroup: '', sets: '', reps: '', weight: '', notes: '' });

function emptyWorkout() {
  return {
    title: '',
    category: 'strength',
    performedAt: todayKey(),
    durationMin: '',
    caloriesBurned: '',
    tags: '',
    notes: '',
    exercises: [blankExercise()],
  };
}

function toForm(workout) {
  return {
    title: workout.title || '',
    category: workout.category || 'strength',
    performedAt: (workout.performedAt || '').slice(0, 10) || todayKey(),
    durationMin: workout.durationMin ?? '',
    caloriesBurned: workout.caloriesBurned ?? '',
    tags: (workout.tags || []).join(', '),
    notes: workout.notes || '',
    exercises: workout.exercises?.length
      ? workout.exercises.map((exercise) => ({
          name: exercise.name || '',
          muscleGroup: exercise.muscleGroup || '',
          sets: exercise.sets ?? '',
          reps: exercise.reps ?? '',
          weight: exercise.weight ?? '',
          notes: exercise.notes || '',
        }))
      : [blankExercise()],
  };
}

export default function WorkoutEditor({ open, workout, onClose, onSaved }) {
  const [form, setForm] = useState(emptyWorkout);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setForm(workout ? toForm(workout) : emptyWorkout());
    setErrors({});
    setError('');
  }, [open, workout]);

  const setField = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const updateExercise = (index, field, value) =>
    setForm((current) => ({
      ...current,
      exercises: current.exercises.map((exercise, i) => (i === index ? { ...exercise, [field]: value } : exercise)),
    }));

  const addExercise = () => setForm((current) => ({ ...current, exercises: [...current.exercises, blankExercise()] }));

  const removeExercise = (index) =>
    setForm((current) => ({ ...current, exercises: current.exercises.filter((_, i) => i !== index) }));

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setErrors({});

    if (!form.title.trim()) {
      setErrors({ title: 'Give your workout a title.' });
      return;
    }

    const exercises = form.exercises
      .filter((exercise) => exercise.name.trim())
      .map((exercise) => ({
        name: exercise.name.trim(),
        muscleGroup: exercise.muscleGroup.trim(),
        sets: Number(exercise.sets) || 0,
        reps: Number(exercise.reps) || 0,
        weight: Number(exercise.weight) || 0,
        notes: exercise.notes.trim(),
      }));

    const payload = {
      title: form.title.trim(),
      category: form.category,
      tags: form.tags
        .split(',')
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean),
      notes: form.notes.trim(),
      durationMin: Number(form.durationMin) || 0,
      caloriesBurned: Number(form.caloriesBurned) || 0,
      performedAt: form.performedAt,
      exercises,
    };

    setSaving(true);
    try {
      const response = workout
        ? await workoutApi.update(workout._id, payload)
        : await workoutApi.create(payload);
      toast.success(workout ? 'Workout updated.' : 'Workout logged. Nice work!');
      onSaved?.(response.data.data.workout);
      onClose?.();
    } catch (err) {
      const message = apiError(err, 'Could not save this workout.');
      setError(message);
      setErrors(fieldErrors(err));
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={workout ? 'Edit workout' : 'Log a workout'}
      description={workout ? 'Update the details of this session.' : 'Capture what you did while it is fresh.'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" form="workout-form" loading={saving}>
            {workout ? 'Save changes' : 'Save workout'}
          </Button>
        </>
      }
    >
      <form id="workout-form" onSubmit={onSubmit} className="space-y-5" noValidate>
        <Input
          label="Workout title"
          placeholder="e.g. Push Day — Chest & Shoulders"
          value={form.title}
          onChange={setField('title')}
          error={errors.title}
          required
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select label="Category" value={form.category} onChange={setField('category')} options={CATEGORY_OPTIONS} />
          <Input label="Date" type="date" value={form.performedAt} onChange={setField('performedAt')} max={todayKey()} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Duration (min)" type="number" min="0" max="1440" placeholder="60" value={form.durationMin} onChange={setField('durationMin')} />
          <Input label="Calories burned" type="number" min="0" max="10000" placeholder="420" value={form.caloriesBurned} onChange={setField('caloriesBurned')} />
        </div>

        <Input
          label="Tags"
          placeholder="push, chest, shoulders"
          value={form.tags}
          onChange={setField('tags')}
          hint="Separate tags with commas."
        />

        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="label mb-0">Exercises</p>
            <Button type="button" variant="secondary" size="sm" icon={Plus} onClick={addExercise}>
              Add exercise
            </Button>
          </div>

          <div className="space-y-3">
            {form.exercises.map((exercise, index) => (
              <div key={index} className="rounded-2xl border border-line bg-elevated p-3.5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
                    <Dumbbell className="h-3.5 w-3.5 text-brand" /> Exercise {index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeExercise(index)}
                    className="text-muted transition hover:text-rose-400"
                    aria-label={`Remove exercise ${index + 1}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 grid-cols-2 gap-3 sm:grid-cols-6">
                  <Input
                    wrapperClassName="col-span-2 sm:col-span-3"
                    label="Name"
                    placeholder="Barbell Bench Press"
                    value={exercise.name}
                    onChange={(event) => updateExercise(index, 'name', event.target.value)}
                  />
                  <Input
                    wrapperClassName="col-span-2 sm:col-span-3"
                    label="Muscle group"
                    placeholder="Chest"
                    value={exercise.muscleGroup}
                    onChange={(event) => updateExercise(index, 'muscleGroup', event.target.value)}
                  />
                  <Input
                    wrapperClassName="col-span-1 sm:col-span-2"
                    label="Sets"
                    type="number"
                    min="0"
                    placeholder="4"
                    value={exercise.sets}
                    onChange={(event) => updateExercise(index, 'sets', event.target.value)}
                  />
                  <Input
                    wrapperClassName="col-span-1 sm:col-span-2"
                    label="Reps"
                    type="number"
                    min="0"
                    placeholder="8"
                    value={exercise.reps}
                    onChange={(event) => updateExercise(index, 'reps', event.target.value)}
                  />
                  <Input
                    wrapperClassName="col-span-2 sm:col-span-2"
                    label="Weight (kg)"
                    type="number"
                    min="0"
                    step="0.5"
                    placeholder="72.5"
                    value={exercise.weight}
                    onChange={(event) => updateExercise(index, 'weight', event.target.value)}
                  />
                  <Input
                    wrapperClassName="col-span-2 sm:col-span-6"
                    label="Exercise notes"
                    placeholder="Tempo, RPE, cues…"
                    value={exercise.notes}
                    onChange={(event) => updateExercise(index, 'notes', event.target.value)}
                  />
                </div>
              </div>
            ))}
          </div>

          {form.exercises.length === 0 && (
            <button type="button" onClick={addExercise} className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-line px-4 py-6 text-sm text-muted transition hover:border-brand/40 hover:text-ink">
              <Plus className="h-4 w-4" /> Add your first exercise
            </button>
          )}
        </div>

        <Textarea
          label="Session notes"
          rows={3}
          placeholder="How did it feel? Anything to adjust next time?"
          value={form.notes}
          onChange={setField('notes')}
        />

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300" role="alert">
            <Info className="mt-0.5 h-4 w-4 shrink-0" /> {error}
          </div>
        )}
      </form>
    </Drawer>
  );
}
