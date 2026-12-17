import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Camera,
  Check,
  Download,
  KeyRound,
  Loader2,
  Lock,
  Monitor,
  Moon,
  Palette,
  Save,
  ShieldCheck,
  Sun,
  Trash2,
  UserRound,
  Ruler,
  Bell,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Tabs from '../components/ui/Tabs';
import Toggle from '../components/ui/Toggle';
import Modal from '../components/ui/Modal';
import Avatar from '../components/ui/Avatar';
import { Input, Select, Textarea } from '../components/ui/Input';
import { authApi, userApi } from '../api/endpoints';
import { apiError, fieldErrors } from '../api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { ACTIVITY_LEVELS, FITNESS_GOALS, GENDER_OPTIONS } from '../utils/constants';
import { downloadBlob } from '../utils/pdf';
import { formatDate } from '../utils/format';

const SECTIONS = [
  { value: 'profile', label: 'Profile' },
  { value: 'preferences', label: 'Preferences' },
  { value: 'privacy', label: 'Privacy' },
  { value: 'security', label: 'Security' },
  { value: 'data', label: 'Data & account' },
];

const NOTIFICATION_ITEMS = [
  { key: 'workoutReminders', label: 'Workout reminders', description: 'Nudges to train when you planned to.' },
  { key: 'mealReminders', label: 'Meal reminders', description: 'Gentle prompts to log meals and water.' },
  { key: 'goalAchievements', label: 'Goal achievements', description: 'Celebrate milestones the moment you hit them.' },
  { key: 'social', label: 'Community activity', description: 'New followers, likes and replies.' },
  { key: 'email', label: 'Email updates', description: 'Weekly summaries and important account notices.' },
];

function SectionCard({ title, description, icon: Icon, children, accent = '#c8f751', footer }) {
  return (
    <section className="card">
      <div className="flex items-start gap-3 border-b border-line px-5 py-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: `${accent}18`, color: accent }}>
          <Icon className="h-4 w-4" />
        </span>
        <div>
          <h2 className="font-display text-base font-semibold text-ink">{title}</h2>
          {description && <p className="mt-0.5 text-xs text-muted">{description}</p>}
        </div>
      </div>
      <div className="px-5 py-5">{children}</div>
      {footer && <div className="flex justify-end border-t border-line px-5 py-4">{footer}</div>}
    </section>
  );
}

export default function Settings() {
  usePageTitle('Settings');
  const { user, updateUser, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [section, setSection] = useState('profile');
  const [profile, setProfile] = useState(null);
  const [preferences, setPreferences] = useState(null);
  const [privacy, setPrivacy] = useState({ profilePublic: true, shareProgress: false });
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState('');
  const [errors, setErrors] = useState({});
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!user) return;
    setProfile({
      name: user.name || '',
      username: user.username || '',
      email: user.email || '',
      bio: user.bio || '',
      dateOfBirth: user.dateOfBirth ? String(user.dateOfBirth).slice(0, 10) : '',
      gender: user.gender || 'prefer_not_to_say',
      heightCm: user.heightCm ?? '',
      weightKg: user.weightKg ?? '',
      fitnessGoal: user.fitnessGoal || 'general_fitness',
      activityLevel: user.activityLevel || 'moderate',
    });
    setPreferences({
      units: user.units || 'metric',
      theme: user.theme || theme || 'dark',
      notifications: { ...(user.notifications || {}) },
    });
    setPrivacy({
      profilePublic: user.privacy?.profilePublic !== false,
      shareProgress: Boolean(user.privacy?.shareProgress),
    });
  }, [user, theme]);

  if (!user || !profile || !preferences) return null;

  const setProfileField = (field) => (event) => setProfile((current) => ({ ...current, [field]: event.target.value }));
  const setPreference = (field, value) => setPreferences((current) => ({ ...current, [field]: value }));
  const setNotification = (key, value) =>
    setPreferences((current) => ({ ...current, notifications: { ...current.notifications, [key]: value } }));

  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving('profile');
    setErrors({});
    try {
      const payload = {
        name: profile.name.trim(),
        username: profile.username.trim().toLowerCase(),
        email: profile.email.trim(),
        bio: profile.bio.trim(),
        gender: profile.gender,
        fitnessGoal: profile.fitnessGoal,
        activityLevel: profile.activityLevel,
      };
      if (profile.dateOfBirth) payload.dateOfBirth = profile.dateOfBirth;
      if (profile.heightCm !== '') payload.heightCm = Number(profile.heightCm);
      if (profile.weightKg !== '') payload.weightKg = Number(profile.weightKg);

      const { data } = await userApi.updateMe(payload);
      updateUser(data.data.user);
      toast.success('Profile updated.');
    } catch (err) {
      const message = apiError(err, 'Could not update your profile.');
      setErrors(fieldErrors(err));
      toast.error(message);
    } finally {
      setSaving('');
    }
  };

  const onAvatar = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      toast.error('Images must be under 4 MB.');
      return;
    }
    const formData = new FormData();
    formData.append('avatar', file);
    setAvatarUploading(true);
    try {
      const { data } = await userApi.uploadAvatar(formData);
      updateUser(data.data.user);
      toast.success('Avatar updated.');
    } catch (err) {
      toast.error(apiError(err, 'Could not upload your avatar.'));
    } finally {
      setAvatarUploading(false);
    }
  };

  const savePreferences = async (event) => {
    event.preventDefault();
    setSaving('preferences');
    try {
      const { data } = await userApi.updatePreferences({
        units: preferences.units,
        theme: preferences.theme,
        notifications: preferences.notifications,
      });
      updateUser(data.data.user);
      setTheme(preferences.theme);
      toast.success('Preferences saved.');
    } catch (err) {
      toast.error(apiError(err, 'Could not save preferences.'));
    } finally {
      setSaving('');
    }
  };

  const savePrivacy = async () => {
    setSaving('privacy');
    try {
      const { data } = await userApi.updatePrivacy(privacy);
      updateUser(data.data.user);
      toast.success('Privacy updated.');
    } catch (err) {
      toast.error(apiError(err, 'Could not update privacy settings.'));
    } finally {
      setSaving('');
    }
  };

  const savePassword = async (event) => {
    event.preventDefault();
    setErrors({});
    if (password.newPassword !== password.confirmPassword) {
      setErrors({ confirmPassword: 'Passwords do not match.' });
      return;
    }
    setSaving('security');
    try {
      await authApi.changePassword({ currentPassword: password.currentPassword, newPassword: password.newPassword });
      setPassword({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password updated.');
    } catch (err) {
      const message = apiError(err, 'Could not update your password.');
      setErrors(fieldErrors(err));
      toast.error(message);
    } finally {
      setSaving('');
    }
  };

  const exportData = async () => {
    setExporting(true);
    try {
      const { data } = await userApi.exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      downloadBlob(blob, `pulsefit-export-${new Date().toISOString().slice(0, 10)}.json`);
      toast.success('Your data export has been downloaded.');
    } catch (err) {
      toast.error(apiError(err, 'Could not export your data.'));
    } finally {
      setExporting(false);
    }
  };

  const deleteAccount = async () => {
    if (!deletePassword) {
      toast.error('Enter your password to confirm.');
      return;
    }
    setDeleting(true);
    try {
      await userApi.deleteAccount(deletePassword);
      toast.success('Your account has been deleted.');
      await logout();
      navigate('/');
    } catch (err) {
      toast.error(apiError(err, 'Could not delete your account.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Make it yours"
        title="Settings"
        description="Profile, preferences, privacy and the controls to take your data with you."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[210px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-2">
            <nav className="flex gap-1 overflow-x-auto no-scrollbar lg:flex-col" aria-label="Settings sections">
              {SECTIONS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setSection(item.value)}
                  className={`whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm font-medium transition lg:w-full ${
                    section === item.value ? 'bg-brand/10 text-brand' : 'text-muted hover:bg-elevated hover:text-ink'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="card card-pad mt-4 hidden lg:block">
            <div className="flex flex-col items-center text-center">
              <Avatar src={user.avatar} name={user.name} size="lg" ring />
              <p className="mt-3 truncate font-display text-sm font-semibold text-ink">{user.name}</p>
              <p className="truncate text-[11px] text-muted">@{user.username}</p>
              <Badge className="mt-2" color="#c8f751" dot>Member</Badge>
            </div>
          </div>
        </aside>

        <div className="min-w-0 space-y-5">
          {section === 'profile' && (
            <>
              <SectionCard title="Profile photo" description="A clear face helps the community recognise you." icon={Camera}>
                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                  <Avatar src={user.avatar} name={user.name} size="xl" />
                  <div>
                    <p className="text-sm font-medium text-ink">{user.name}</p>
                    <p className="text-xs text-muted">JPG, PNG or WebP · up to 4 MB</p>
                    <input ref={fileRef} type="file" accept="image/*" onChange={onAvatar} className="hidden" />
                    <Button
                      variant="secondary"
                      size="sm"
                      className="mt-2"
                      icon={avatarUploading ? Loader2 : Camera}
                      loading={avatarUploading}
                      onClick={() => fileRef.current?.click()}
                    >
                      Change photo
                    </Button>
                  </div>
                </div>
              </SectionCard>

              <SectionCard
                title="Personal details"
                description="Used to personalise targets and your public profile."
                icon={UserRound}
                footer={
                  <Button type="submit" form="profile-form" loading={saving === 'profile'} icon={Save}>
                    Save profile
                  </Button>
                }
              >
                <form id="profile-form" onSubmit={saveProfile} className="space-y-4" noValidate>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input label="Full name" value={profile.name} onChange={setProfileField('name')} error={errors.name} required />
                    <Input label="Username" value={profile.username} onChange={setProfileField('username')} error={errors.username} hint="Lowercase letters, numbers, dots and underscores." required />
                  </div>
                  <Input label="Email" type="email" value={profile.email} onChange={setProfileField('email')} error={errors.email} required />
                  <Textarea label="Bio" rows={3} maxLength={300} value={profile.bio} onChange={setProfileField('bio')} hint={`${profile.bio.length}/300 characters`} />
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input label="Date of birth" type="date" value={profile.dateOfBirth} onChange={setProfileField('dateOfBirth')} error={errors.dateOfBirth} />
                    <Select label="Gender" value={profile.gender} onChange={setProfileField('gender')} options={GENDER_OPTIONS} />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input label="Height (cm)" type="number" min="50" max="260" value={profile.heightCm} onChange={setProfileField('heightCm')} error={errors.heightCm} />
                    <Input label="Weight (kg)" type="number" min="20" max="400" step="0.1" value={profile.weightKg} onChange={setProfileField('weightKg')} error={errors.weightKg} />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Select label="Fitness goal" value={profile.fitnessGoal} onChange={setProfileField('fitnessGoal')} options={FITNESS_GOALS} />
                    <Select label="Activity level" value={profile.activityLevel} onChange={setProfileField('activityLevel')} options={ACTIVITY_LEVELS} />
                  </div>
                </form>
              </SectionCard>
            </>
          )}

          {section === 'preferences' && (
            <>
              <SectionCard
                title="Units & appearance"
                description="How PulseFit displays measurements and looks on your device."
                icon={Palette}
                footer={
                  <Button type="submit" form="preferences-form" loading={saving === 'preferences'} icon={Save}>
                    Save preferences
                  </Button>
                }
              >
                <form id="preferences-form" onSubmit={savePreferences} className="space-y-6" noValidate>
                  <div>
                    <p className="label">Measurement units</p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {[
                        { value: 'metric', label: 'Metric', hint: 'Kilograms, centimetres, litres' },
                        { value: 'imperial', label: 'Imperial', hint: 'Pounds, inches, fluid ounces' },
                      ].map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setPreference('units', option.value)}
                          className={`rounded-xl border p-3 text-left transition ${
                            preferences.units === option.value ? 'border-brand/50 bg-brand/[0.07]' : 'border-line bg-elevated hover:border-brand/30'
                          }`}
                        >
                          <span className="flex items-center justify-between text-sm font-semibold text-ink">
                            {option.label}
                            {preferences.units === option.value && <Check className="h-4 w-4 text-brand" />}
                          </span>
                          <span className="mt-0.5 block text-[11px] text-muted">{option.hint}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="label">Theme</p>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { value: 'dark', label: 'Dark', icon: Moon },
                        { value: 'light', label: 'Light', icon: Sun },
                        { value: 'system', label: 'System', icon: Monitor },
                      ].map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setPreference('theme', option.value)}
                          className={`flex flex-col items-center gap-2 rounded-xl border p-3 text-xs font-semibold transition ${
                            preferences.theme === option.value ? 'border-brand/50 bg-brand/[0.07] text-ink' : 'border-line bg-elevated text-muted hover:text-ink'
                          }`}
                        >
                          <option.icon className="h-4 w-4" />
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </form>
              </SectionCard>

              <SectionCard
                title="Notifications"
                description="Choose what is worth interrupting you for."
                icon={Bell}
                accent="#fb923c"
                footer={
                  <Button type="submit" form="preferences-form" loading={saving === 'preferences'} icon={Save}>
                    Save preferences
                  </Button>
                }
              >
                <div className="space-y-4">
                  {NOTIFICATION_ITEMS.map((item) => (
                    <Toggle
                      key={item.key}
                      checked={Boolean(preferences.notifications[item.key])}
                      onChange={(value) => setNotification(item.key, value)}
                      label={item.label}
                      description={item.description}
                    />
                  ))}
                </div>
              </SectionCard>
            </>
          )}

          {section === 'privacy' && (
            <SectionCard
              title="Privacy"
              description="You decide what the community can see."
              icon={ShieldCheck}
              accent="#3de1b0"
              footer={
                <Button onClick={savePrivacy} loading={saving === 'privacy'} icon={Save}>
                  Save privacy
                </Button>
              }
            >
              <div className="space-y-5">
                <Toggle
                  checked={privacy.profilePublic}
                  onChange={(value) => setPrivacy((current) => ({ ...current, profilePublic: value }))}
                  label="Public profile"
                  description="Show your name, bio, stats and posts to other members. Turn off to hide your profile."
                />
                <Toggle
                  checked={privacy.shareProgress}
                  onChange={(value) => setPrivacy((current) => ({ ...current, shareProgress: value }))}
                  label="Share body progress"
                  description="Display your weight trend and latest check-in on your public profile."
                />
                <div className="rounded-xl border border-line bg-elevated p-4">
                  <div className="flex items-start gap-2.5">
                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                    <p className="text-xs leading-relaxed text-muted">
                      Workout details, nutrition logs and measurements are always private. Only the summary stats you enable
                      here are ever visible to others.
                    </p>
                  </div>
                </div>
              </div>
            </SectionCard>
          )}

          {section === 'security' && (
            <>
              <SectionCard
                title="Change password"
                description="Use a strong, unique password you do not reuse elsewhere."
                icon={KeyRound}
                accent="#a78bfa"
                footer={
                  <Button type="submit" form="password-form" loading={saving === 'security'} icon={Save}>
                    Update password
                  </Button>
                }
              >
                <form id="password-form" onSubmit={savePassword} className="space-y-4" noValidate>
                  <Input
                    label="Current password"
                    type="password"
                    autoComplete="current-password"
                    value={password.currentPassword}
                    onChange={(event) => setPassword((current) => ({ ...current, currentPassword: event.target.value }))}
                    error={errors.currentPassword}
                    required
                  />
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="New password"
                      type="password"
                      autoComplete="new-password"
                      value={password.newPassword}
                      onChange={(event) => setPassword((current) => ({ ...current, newPassword: event.target.value }))}
                      error={errors.newPassword}
                      hint="At least 8 characters with a number."
                      required
                    />
                    <Input
                      label="Confirm new password"
                      type="password"
                      autoComplete="new-password"
                      value={password.confirmPassword}
                      onChange={(event) => setPassword((current) => ({ ...current, confirmPassword: event.target.value }))}
                      error={errors.confirmPassword}
                      required
                    />
                  </div>
                </form>
              </SectionCard>

              <SectionCard title="Account details" description="A quick snapshot of your account." icon={Ruler} accent="#38bdf8">
                <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    ['Username', `@${user.username}`],
                    ['Email', user.email],
                    ['Member since', formatDate(user.createdAt)],
                    ['Role', user.role === 'admin' ? 'Administrator' : 'Member'],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-xl border border-line bg-elevated px-3 py-2.5">
                      <dt className="text-[10px] uppercase tracking-wide text-muted">{label}</dt>
                      <dd className="mt-0.5 truncate text-sm font-medium text-ink">{value}</dd>
                    </div>
                  ))}
                </dl>
              </SectionCard>
            </>
          )}

          {section === 'data' && (
            <>
              <SectionCard
                title="Export your data"
                description="Download everything PulseFit stores about you as JSON."
                icon={Download}
                accent="#3de1b0"
                footer={
                  <Button variant="secondary" onClick={exportData} loading={exporting} icon={Download}>
                    Download my data
                  </Button>
                }
              >
                <p className="text-sm leading-relaxed text-muted">
                  Your export includes your profile, workouts, nutrition entries, progress records, goals, reminders, feedback
                  and community posts. Use it to back up your data or move to another service.
                </p>
              </SectionCard>

              <SectionCard
                title="Danger zone"
                description="These actions are permanent. Please be certain."
                icon={AlertTriangle}
                accent="#f472b6"
              >
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/[0.06] p-4">
                  <p className="text-sm font-semibold text-ink">Delete account</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    This permanently deletes your profile, workouts, nutrition history, progress, goals, reminders, feedback and
                    posts. There is no recovery.
                  </p>
                  <Button variant="danger" className="mt-4" icon={Trash2} onClick={() => setDeleteOpen(true)}>
                    Delete my account
                  </Button>
                </div>
              </SectionCard>
            </>
          )}
        </div>
      </div>

      <Modal
        open={deleteOpen}
        onClose={() => {
          setDeleteOpen(false);
          setDeletePassword('');
        }}
        title="Delete your account?"
        description="This cannot be undone. Enter your password to confirm."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteOpen(false)} disabled={deleting}>Cancel</Button>
            <Button variant="danger" loading={deleting} onClick={deleteAccount} icon={Trash2}>Delete forever</Button>
          </>
        }
      >
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          value={deletePassword}
          onChange={(event) => setDeletePassword(event.target.value)}
          placeholder="Confirm your password"
        />
      </Modal>

      <p className="pb-2 text-center text-[11px] text-muted">
        PulseFit v1.0 · A product by Team Rylen
      </p>
    </div>
  );
}
