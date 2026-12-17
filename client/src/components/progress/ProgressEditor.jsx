import { useEffect, useState } from 'react';
import { Info, Plus, Scale, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Drawer from '../ui/Drawer';
import Button from '../ui/Button';
import { Input, Select, Textarea } from '../ui/Input';
import { progressApi } from '../../api/endpoints';
import { apiError, fieldErrors } from '../../api';
import { MEASUREMENT_FIELDS, MOOD_OPTIONS } from '../../utils/constants';
import { todayKey } from '../../utils/format';

const blankPerformance = () => ({ label: '', value: '', unit: 'kg' });

function emptyForm() {
  return {
    date: todayKey(),
    weightKg: '',
    bodyFatPct: '',
    restingHeartRate: '',
    mood: 'good',
    notes: '',
    measurements: MEASUREMENT_FIELDS.reduce((acc, field) => ({ ...acc, [field.key]: '' }), {}),
    performance: [],
  };
}

function toForm(record) {
  return {
    date: (record.date || '').slice(0, 10) || todayKey(),
    weightKg: record.weightKg ?? '',
    bodyFatPct: record.bodyFatPct ?? '',
    restingHeartRate: record.restingHeartRate ?? '',
    mood: record.mood || 'good',
    notes: record.notes || '',
    measurements: MEASUREMENT_FIELDS.reduce(
      (acc, field) => ({ ...acc, [field.key]: record.measurements?.[field.key] ?? '' }),
      {}
    ),
    performance: (record.performance || []).map((item) => ({
      label: item.label || '',
      value: item.value ?? '',
      unit: item.unit || 'kg',
    })),
  };
}

export default function ProgressEditor({ open, record, onClose, onSaved }) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    setForm(record ? toForm(record) : emptyForm());
    setError('');
    setErrors({});
  }, [open, record]);

  const setField = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const setMeasurement = (key, value) =>
    setForm((current) => ({ ...current, measurements: { ...current.measurements, [key]: value } }));

  const updatePerformance = (index, field, value) =>
    setForm((current) => ({
      ...current,
      performance: current.performance.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    }));

  const addPerformance = () => setForm((current) => ({ ...current, performance: [...current.performance, blankPerformance()] }));

  const removePerformance = (index) =>
    setForm((current) => ({ ...current, performance: current.performance.filter((_, i) => i !== index) }));

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setErrors({});

    if (!form.weightKg && !form.bodyFatPct && !form.restingHeartRate && !Object.values(form.measurements).some(Boolean)) {
      setError('Add at least one measurement — weight is the easiest place to start.');
      return;
    }

    const measurements = {};
    MEASUREMENT_FIELDS.forEach((field) => {
      if (form.measurements[field.key] !== '' && form.measurements[field.key] !== undefined) {
        measurements[field.key] = Number(form.measurements[field.key]);
      }
    });

    const payload = {
      date: form.date,
      weightKg: form.weightKg === '' ? undefined : Number(form.weightKg),
      bodyFatPct: form.bodyFatPct === '' ? undefined : Number(form.bodyFatPct),
      restingHeartRate: form.restingHeartRate === '' ? undefined : Number(form.restingHeartRate),
      measurements,
      performance: form.performance
        .filter((item) => item.label.trim() && item.value !== '')
        .map((item) => ({ label: item.label.trim(), value: Number(item.value), unit: item.unit || 'kg' })),
      mood: form.mood,
      notes: form.notes.trim(),
    };

    setSaving(true);
    try {
      if (record) await progressApi.update(record._id, payload);
      else await progressApi.create(payload);
      toast.success(record ? 'Check-in updated.' : 'Check-in logged.');
      onSaved?.();
      onClose?.();
    } catch (err) {
      const message = apiError(err, 'Could not save this check-in.');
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
      title={record ? 'Edit check-in' : 'Log a check-in'}
      description="Small, consistent measurements tell the clearest story."
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" form="progress-form" loading={saving}>
            {record ? 'Save changes' : 'Save check-in'}
          </Button>
        </>
      }
    >
      <form id="progress-form" onSubmit={onSubmit} className="space-y-6" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Date" type="date" value={form.date} max={todayKey()} onChange={setField('date')} error={errors.date} />
          <Select label="How do you feel?" value={form.mood} onChange={setField('mood')} options={MOOD_OPTIONS} />
        </div>

        <div>
          <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            <Scale className="h-3.5 w-3.5 text-brand" /> Body metrics
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input label="Weight (kg)" type="number" min="20" max="400" step="0.1" placeholder="78.4" value={form.weightKg} onChange={setField('weightKg')} error={errors.weightKg} />
            <Input label="Body fat (%)" type="number" min="0" max="70" step="0.1" placeholder="18.5" value={form.bodyFatPct} onChange={setField('bodyFatPct')} error={errors.bodyFatPct} />
            <Input label="Resting HR (bpm)" type="number" min="25" max="220" placeholder="58" value={form.restingHeartRate} onChange={setField('restingHeartRate')} error={errors.restingHeartRate} />
          </div>
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted">Measurements (cm)</p>
          <div className="grid grid-cols-1 grid-cols-2 gap-3 sm:grid-cols-3">
            {MEASUREMENT_FIELDS.map((field) => (
              <Input
                key={field.key}
                label={field.label}
                type="number"
                min="0"
                step="0.1"
                placeholder="—"
                value={form.measurements[field.key]}
                onChange={(event) => setMeasurement(field.key, event.target.value)}
              />
            ))}
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Performance metrics</p>
            <Button type="button" variant="secondary" size="sm" icon={Plus} onClick={addPerformance}>
              Add metric
            </Button>
          </div>
          {form.performance.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line px-4 py-5 text-center text-xs text-muted">
              Track things like bench press 1RM, 5k time or vertical jump.
            </p>
          ) : (
            <div className="space-y-2">
              {form.performance.map((item, index) => (
                <div key={index} className="flex items-end gap-2 rounded-xl border border-line bg-elevated p-2.5">
                  <Input
                    wrapperClassName="flex-1"
                    label={index === 0 ? 'Metric' : undefined}
                    placeholder="Bench press 1RM"
                    value={item.label}
                    onChange={(event) => updatePerformance(index, 'label', event.target.value)}
                  />
                  <Input
                    wrapperClassName="w-20"
                    label={index === 0 ? 'Value' : undefined}
                    type="number"
                    step="0.1"
                    placeholder="90"
                    value={item.value}
                    onChange={(event) => updatePerformance(index, 'value', event.target.value)}
                  />
                  <Input
                    wrapperClassName="w-20"
                    label={index === 0 ? 'Unit' : undefined}
                    placeholder="kg"
                    value={item.unit}
                    onChange={(event) => updatePerformance(index, 'unit', event.target.value)}
                  />
                  <button type="button" onClick={() => removePerformance(index)} className="mb-2 rounded-lg p-2 text-muted transition hover:text-rose-400" aria-label="Remove metric">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <Textarea label="Notes" rows={3} placeholder="Energy, sleep, stress, anything worth remembering…" value={form.notes} onChange={setField('notes')} />

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300" role="alert">
            <Info className="mt-0.5 h-4 w-4 shrink-0" /> {error}
          </div>
        )}
      </form>
    </Drawer>
  );
}
