import { useEffect, useState } from 'react';
import { Info } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { Input, Select, Textarea } from '../ui/Input';
import { goalApi } from '../../api/endpoints';
import { apiError, fieldErrors } from '../../api';
import { GOAL_TYPE_META } from '../../utils/constants';

const TYPE_OPTIONS = Object.entries(GOAL_TYPE_META).map(([value, meta]) => ({ value, label: meta.label }));

const UNIT_SUGGESTIONS = {
  weight: 'kg',
  strength: 'kg',
  endurance: 'km',
  nutrition: 'days',
  habit: 'days',
  custom: '',
};

function emptyForm() {
  return {
    title: '',
    type: 'strength',
    startValue: 0,
    currentValue: 0,
    targetValue: '',
    unit: 'kg',
    deadline: '',
    notes: '',
  };
}

export default function GoalEditor({ open, goal, onClose, onSaved }) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    if (goal) {
      setForm({
        title: goal.title || '',
        type: goal.type || 'custom',
        startValue: goal.startValue ?? 0,
        currentValue: goal.currentValue ?? 0,
        targetValue: goal.targetValue ?? '',
        unit: goal.unit || '',
        deadline: goal.deadline ? String(goal.deadline).slice(0, 10) : '',
        notes: goal.notes || '',
      });
    } else {
      setForm(emptyForm());
    }
    setError('');
    setErrors({});
  }, [open, goal]);

  const setField = (field) => (event) => {
    const value = event.target.value;
    setForm((current) => {
      const next = { ...current, [field]: value };
      if (field === 'type' && !current.unit) next.unit = UNIT_SUGGESTIONS[value] || '';
      return next;
    });
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setErrors({});

    if (!form.title.trim()) {
      setErrors({ title: 'Give your goal a title.' });
      return;
    }
    if (form.targetValue === '' || Number.isNaN(Number(form.targetValue))) {
      setErrors({ targetValue: 'Enter a numeric target.' });
      return;
    }

    const payload = {
      title: form.title.trim(),
      type: form.type,
      startValue: Number(form.startValue) || 0,
      currentValue: Number(form.currentValue) || 0,
      targetValue: Number(form.targetValue),
      unit: form.unit.trim(),
      deadline: form.deadline || null,
      notes: form.notes.trim(),
    };

    setSaving(true);
    try {
      if (goal) await goalApi.update(goal._id, payload);
      else await goalApi.create(payload);
      toast.success(goal ? 'Goal updated.' : 'Goal created. Let’s chase it.');
      onSaved?.();
      onClose?.();
    } catch (err) {
      const message = apiError(err, 'Could not save this goal.');
      setError(message);
      setErrors(fieldErrors(err));
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={goal ? 'Edit goal' : 'Set a new goal'}
      description="Clear targets turn intention into a plan."
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" form="goal-form" loading={saving}>{goal ? 'Save changes' : 'Create goal'}</Button>
        </>
      }
    >
      <form id="goal-form" onSubmit={onSubmit} className="space-y-5" noValidate>
        <Input
          label="Goal title"
          placeholder="e.g. Bench press 100 kg"
          value={form.title}
          onChange={setField('title')}
          error={errors.title}
          required
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select label="Type" value={form.type} onChange={setField('type')} options={TYPE_OPTIONS} />
          <Input label="Unit" placeholder="kg, km, days…" value={form.unit} onChange={setField('unit')} hint="Shown next to every value." />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input label="Start value" type="number" step="0.1" value={form.startValue} onChange={setField('startValue')} />
          <Input label="Current value" type="number" step="0.1" value={form.currentValue} onChange={setField('currentValue')} />
          <Input
            label="Target value"
            type="number"
            step="0.1"
            placeholder="100"
            value={form.targetValue}
            onChange={setField('targetValue')}
            error={errors.targetValue}
            required
          />
        </div>

        <Input label="Target date" type="date" value={form.deadline} onChange={setField('deadline')} hint="Optional — but deadlines create focus." />

        <Textarea
          label="Why does this matter?"
          rows={3}
          placeholder="The reason you will keep going when motivation dips…"
          value={form.notes}
          onChange={setField('notes')}
        />

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300" role="alert">
            <Info className="mt-0.5 h-4 w-4 shrink-0" /> {error}
          </div>
        )}
      </form>
    </Modal>
  );
}
