import { useEffect, useState } from 'react';
import { Info } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { Input, Select, Textarea } from '../ui/Input';
import { reminderApi } from '../../api/endpoints';
import { apiError, fieldErrors } from '../../api';
import { REMINDER_TYPE_META, WEEKDAYS } from '../../utils/constants';

const TYPE_OPTIONS = Object.entries(REMINDER_TYPE_META).map(([value, meta]) => ({ value, label: meta.label }));

const emptyForm = () => ({
  title: '',
  type: 'workout',
  time: '18:00',
  daysOfWeek: [1, 2, 3, 4, 5, 6, 0],
  notes: '',
  enabled: true,
});

export default function ReminderEditor({ open, reminder, onClose, onSaved }) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    if (reminder) {
      setForm({
        title: reminder.title || '',
        type: reminder.type || 'custom',
        time: reminder.time || '18:00',
        daysOfWeek: reminder.daysOfWeek?.length ? reminder.daysOfWeek : [0, 1, 2, 3, 4, 5, 6],
        notes: reminder.notes || '',
        enabled: reminder.enabled !== false,
      });
    } else {
      setForm(emptyForm());
    }
    setError('');
    setErrors({});
  }, [open, reminder]);

  const setField = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const toggleDay = (day) =>
    setForm((current) => ({
      ...current,
      daysOfWeek: current.daysOfWeek.includes(day)
        ? current.daysOfWeek.filter((value) => value !== day)
        : [...current.daysOfWeek, day],
    }));

  const setEveryDay = () => setForm((current) => ({ ...current, daysOfWeek: [0, 1, 2, 3, 4, 5, 6] }));
  const setWeekdays = () => setForm((current) => ({ ...current, daysOfWeek: [1, 2, 3, 4, 5] }));

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setErrors({});

    if (!form.title.trim()) {
      setErrors({ title: 'Give your reminder a title.' });
      return;
    }
    if (!form.time) {
      setErrors({ time: 'Choose a time.' });
      return;
    }
    if (form.daysOfWeek.length === 0) {
      setError('Pick at least one day for this reminder.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      type: form.type,
      time: form.time,
      daysOfWeek: [...form.daysOfWeek].sort((a, b) => a - b),
      notes: form.notes.trim(),
      enabled: form.enabled,
    };

    setSaving(true);
    try {
      if (reminder) await reminderApi.update(reminder._id, payload);
      else await reminderApi.create(payload);
      toast.success(reminder ? 'Reminder updated.' : 'Reminder created.');
      onSaved?.();
      onClose?.();
    } catch (err) {
      const message = apiError(err, 'Could not save this reminder.');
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
      title={reminder ? 'Edit reminder' : 'New reminder'}
      description="A well-timed nudge beats a perfect plan you forget."
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" form="reminder-form" loading={saving}>{reminder ? 'Save changes' : 'Create reminder'}</Button>
        </>
      }
    >
      <form id="reminder-form" onSubmit={onSubmit} className="space-y-5" noValidate>
        <Input
          label="Reminder title"
          placeholder="e.g. Evening walk"
          value={form.title}
          onChange={setField('title')}
          error={errors.title}
          required
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select label="Type" value={form.type} onChange={setField('type')} options={TYPE_OPTIONS} />
          <Input label="Time" type="time" value={form.time} onChange={setField('time')} error={errors.time} required />
        </div>

        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <p className="label mb-0">Repeat on</p>
            <div className="flex gap-2">
              <button type="button" onClick={setEveryDay} className="text-[11px] font-semibold text-brand hover:underline">Every day</button>
              <button type="button" onClick={setWeekdays} className="text-[11px] font-semibold text-muted hover:text-ink hover:underline">Weekdays</button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {WEEKDAYS.map((day) => {
              const active = form.daysOfWeek.includes(day.value);
              return (
                <button
                  key={day.value}
                  type="button"
                  onClick={() => toggleDay(day.value)}
                  aria-pressed={active}
                  className={`rounded-xl border py-2 text-xs font-semibold transition ${
                    active ? 'border-brand/50 bg-brand/15 text-brand' : 'border-line bg-elevated text-muted hover:text-ink'
                  }`}
                >
                  {day.short}
                  <span className="sr-only">{day.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <Textarea
          label="Notes"
          rows={2}
          placeholder="Optional context for future you…"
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
