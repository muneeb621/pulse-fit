import { useEffect, useState } from 'react';
import { Info, Sparkles, Utensils } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { Input, Select, Textarea } from '../ui/Input';
import { nutritionApi } from '../../api/endpoints';
import { apiError, fieldErrors } from '../../api';
import { MEAL_META } from '../../utils/constants';
import { formatNumber } from '../../utils/format';

const MEAL_OPTIONS = Object.entries(MEAL_META).map(([value, meta]) => ({ value, label: meta.label }));

const emptyForm = (mealType = 'breakfast') => ({
  mealType,
  foodName: '',
  quantity: 1,
  servingSize: 'serving',
  calories: '',
  protein: '',
  carbs: '',
  fat: '',
  notes: '',
});

export default function AddFoodModal({ open, entry, mealType, date, presets = [], onClose, onSaved }) {
  const [form, setForm] = useState(emptyForm(mealType));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    if (entry) {
      setForm({
        mealType: entry.mealType,
        foodName: entry.foodName,
        quantity: entry.quantity,
        servingSize: entry.servingSize,
        calories: entry.calories,
        protein: entry.protein,
        carbs: entry.carbs,
        fat: entry.fat,
        notes: entry.notes || '',
      });
    } else {
      setForm(emptyForm(mealType));
    }
    setError('');
    setErrors({});
  }, [open, entry, mealType]);

  const setField = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const applyPreset = (preset) => {
    setForm((current) => ({
      ...current,
      foodName: preset.foodName,
      servingSize: preset.servingSize,
      quantity: 1,
      calories: preset.calories,
      protein: preset.protein,
      carbs: preset.carbs,
      fat: preset.fat,
    }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setErrors({});
    if (!form.foodName.trim()) {
      setErrors({ foodName: 'Enter a food name.' });
      return;
    }

    const payload = {
      date,
      mealType: form.mealType,
      foodName: form.foodName.trim(),
      quantity: Number(form.quantity) || 1,
      servingSize: form.servingSize || 'serving',
      calories: Number(form.calories) || 0,
      protein: Number(form.protein) || 0,
      carbs: Number(form.carbs) || 0,
      fat: Number(form.fat) || 0,
      notes: form.notes.trim(),
    };

    setSaving(true);
    try {
      if (entry) await nutritionApi.update(entry._id, payload);
      else await nutritionApi.create(payload);
      toast.success(entry ? 'Meal updated.' : 'Food logged.');
      onSaved?.();
      onClose?.();
    } catch (err) {
      const message = apiError(err, 'Could not save this food.');
      setError(message);
      setErrors(fieldErrors(err));
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const calories = Number(form.calories) || 0;
  const protein = Number(form.protein) || 0;
  const carbs = Number(form.carbs) || 0;
  const fat = Number(form.fat) || 0;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={entry ? 'Edit food entry' : 'Add food'}
      description={`Logging for ${date}`}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" form="food-form" loading={saving}>{entry ? 'Save changes' : 'Add food'}</Button>
        </>
      }
    >
      <form id="food-form" onSubmit={onSubmit} className="space-y-5" noValidate>
        {!entry && presets.length > 0 && (
          <div>
            <p className="label flex items-center gap-1.5"><Sparkles className="h-3.5 w-3.5 text-brand" /> Quick add from presets</p>
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {presets.map((preset) => (
                <button
                  key={preset.foodName}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="chip shrink-0 hover:border-brand/40 hover:text-ink"
                >
                  {preset.foodName}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select label="Meal" value={form.mealType} onChange={setField('mealType')} options={MEAL_OPTIONS} />
          <Input
            label="Food name"
            placeholder="Grilled chicken breast"
            value={form.foodName}
            onChange={setField('foodName')}
            error={errors.foodName}
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input label="Quantity" type="number" min="0.1" step="0.1" value={form.quantity} onChange={setField('quantity')} />
          <Input label="Serving size" placeholder="100 g" value={form.servingSize} onChange={setField('servingSize')} />
          <Input label="Calories (kcal)" type="number" min="0" step="1" placeholder="165" value={form.calories} onChange={setField('calories')} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input label="Protein (g)" type="number" min="0" step="0.1" placeholder="31" value={form.protein} onChange={setField('protein')} />
          <Input label="Carbs (g)" type="number" min="0" step="0.1" placeholder="0" value={form.carbs} onChange={setField('carbs')} />
          <Input label="Fat (g)" type="number" min="0" step="0.1" placeholder="3.6" value={form.fat} onChange={setField('fat')} />
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-line bg-elevated p-3.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand/10 text-brand">
            <Utensils className="h-4 w-4" />
          </span>
          <div className="flex-1">
            <p className="text-sm font-semibold text-ink">{formatNumber(calories)} kcal</p>
            <p className="text-[11px] text-muted">
              P {formatNumber(protein)}g · C {formatNumber(carbs)}g · F {formatNumber(fat)}g
            </p>
          </div>
          <span className="chip">{form.quantity || 1} × {form.servingSize || 'serving'}</span>
        </div>

        <Textarea label="Notes" rows={2} placeholder="Optional — brand, cooking method, etc." value={form.notes} onChange={setField('notes')} />

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300" role="alert">
            <Info className="mt-0.5 h-4 w-4 shrink-0" /> {error}
          </div>
        )}
      </form>
    </Modal>
  );
}
