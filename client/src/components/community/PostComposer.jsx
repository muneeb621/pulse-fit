import { useEffect, useState } from 'react';
import { Info, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { Input, Textarea } from '../ui/Input';
import { communityApi } from '../../api/endpoints';
import { apiError, fieldErrors } from '../../api';

const PROMPTS = [
  'What did you train today?',
  'Share a personal record or a lesson learned.',
  'Ask the community for advice.',
  'Celebrate a small win — they add up.',
];

export default function PostComposer({ open, onClose, onCreated }) {
  const [form, setForm] = useState({ title: '', body: '', tags: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    setForm({ title: '', body: '', tags: '' });
    setError('');
    setErrors({});
  }, [open]);

  const setField = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setErrors({});
    if (!form.title.trim()) {
      setErrors({ title: 'Add a title.' });
      return;
    }
    if (form.body.trim().length < 3) {
      setErrors({ body: 'Write a little more.' });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        body: form.body.trim(),
        tags: form.tags
          .split(',')
          .map((tag) => tag.trim().replace(/^#/, '').toLowerCase())
          .filter(Boolean)
          .slice(0, 6),
      };
      const { data } = await communityApi.create(payload);
      toast.success('Posted to the community.');
      onCreated?.(data.data.post);
      onClose?.();
    } catch (err) {
      const message = apiError(err, 'Could not publish your post.');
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
      title="Share with the community"
      description="Wins, questions, lessons — this is the place."
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" form="post-form" loading={saving} icon={Send}>{saving ? 'Publishing…' : 'Publish post'}</Button>
        </>
      }
    >
      <form id="post-form" onSubmit={onSubmit} className="space-y-5" noValidate>
        <Input
          label="Title"
          placeholder="A small win worth sharing"
          value={form.title}
          onChange={setField('title')}
          error={errors.title}
          maxLength={140}
          required
        />
        <Textarea
          label="Your post"
          rows={7}
          placeholder={PROMPTS[Math.floor(Math.random() * PROMPTS.length)]}
          value={form.body}
          onChange={setField('body')}
          error={errors.body}
          maxLength={5000}
          required
        />
        <Input
          label="Tags"
          placeholder="strength, nutrition, motivation"
          value={form.tags}
          onChange={setField('tags')}
          hint="Up to 6, comma-separated."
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
