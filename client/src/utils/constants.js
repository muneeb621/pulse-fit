export const APP_NAME = 'PulseFit';
export const APP_TAGLINE = 'Train smarter. Live stronger.';

export const CHART_COLORS = {
  brand: '#c8f751',
  aqua: '#3de1b0',
  violet: '#a78bfa',
  ember: '#fb923c',
  rose: '#f472b6',
  sky: '#38bdf8',
};

export const CHART_PALETTE = [
  CHART_COLORS.brand,
  CHART_COLORS.aqua,
  CHART_COLORS.violet,
  CHART_COLORS.ember,
  CHART_COLORS.rose,
  CHART_COLORS.sky,
];

export const CATEGORY_META = {
  strength: { label: 'Strength', color: '#c8f751' },
  cardio: { label: 'Cardio', color: '#3de1b0' },
  hiit: { label: 'HIIT', color: '#fb923c' },
  mobility: { label: 'Mobility', color: '#a78bfa' },
  sports: { label: 'Sports', color: '#38bdf8' },
  other: { label: 'Other', color: '#94a3b8' },
};

export const MEAL_META = {
  breakfast: { label: 'Breakfast', color: '#fb923c' },
  lunch: { label: 'Lunch', color: '#c8f751' },
  dinner: { label: 'Dinner', color: '#a78bfa' },
  snack: { label: 'Snacks', color: '#3de1b0' },
};

export const GOAL_TYPE_META = {
  weight: { label: 'Weight', color: '#3de1b0' },
  strength: { label: 'Strength', color: '#c8f751' },
  endurance: { label: 'Endurance', color: '#fb923c' },
  nutrition: { label: 'Nutrition', color: '#f472b6' },
  habit: { label: 'Habit', color: '#a78bfa' },
  custom: { label: 'Custom', color: '#38bdf8' },
};

export const NOTIFICATION_META = {
  workout: { label: 'Workout', color: '#c8f751' },
  goal: { label: 'Goal', color: '#a78bfa' },
  follower: { label: 'Follower', color: '#3de1b0' },
  reply: { label: 'Reply', color: '#38bdf8' },
  like: { label: 'Like', color: '#f472b6' },
  system: { label: 'System', color: '#94a3b8' },
  reminder: { label: 'Reminder', color: '#fb923c' },
};

export const REMINDER_TYPE_META = {
  workout: { label: 'Workout', color: '#c8f751' },
  meal: { label: 'Meal', color: '#fb923c' },
  water: { label: 'Water', color: '#38bdf8' },
  goal: { label: 'Goal', color: '#a78bfa' },
  custom: { label: 'Custom', color: '#3de1b0' },
};

export const WEEKDAYS = [
  { value: 1, label: 'Mon', short: 'M' },
  { value: 2, label: 'Tue', short: 'T' },
  { value: 3, label: 'Wed', short: 'W' },
  { value: 4, label: 'Thu', short: 'T' },
  { value: 5, label: 'Fri', short: 'F' },
  { value: 6, label: 'Sat', short: 'S' },
  { value: 0, label: 'Sun', short: 'S' },
];

export const FITNESS_GOALS = [
  { value: 'lose_weight', label: 'Lose weight', hint: 'Sustainable fat loss' },
  { value: 'build_muscle', label: 'Build muscle', hint: 'Strength & hypertrophy' },
  { value: 'improve_endurance', label: 'Improve endurance', hint: 'Run, ride, repeat' },
  { value: 'stay_active', label: 'Stay active', hint: 'Move every day' },
  { value: 'general_fitness', label: 'General fitness', hint: 'Feel better overall' },
];

export const ACTIVITY_LEVELS = [
  { value: 'sedentary', label: 'Sedentary', hint: 'Desk job, little exercise' },
  { value: 'light', label: 'Light', hint: '1–2 sessions / week' },
  { value: 'moderate', label: 'Moderate', hint: '3–4 sessions / week' },
  { value: 'active', label: 'Active', hint: '5–6 sessions / week' },
  { value: 'athlete', label: 'Athlete', hint: 'Daily training' },
];

export const GENDER_OPTIONS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
];

export const MOOD_OPTIONS = [
  { value: 'great', label: 'Great', emoji: '🤩' },
  { value: 'good', label: 'Good', emoji: '🙂' },
  { value: 'okay', label: 'Okay', emoji: '😐' },
  { value: 'tired', label: 'Tired', emoji: '😴' },
  { value: 'stressed', label: 'Stressed', emoji: '😤' },
];

export const MEASUREMENT_FIELDS = [
  { key: 'chest', label: 'Chest' },
  { key: 'waist', label: 'Waist' },
  { key: 'hips', label: 'Hips' },
  { key: 'arms', label: 'Arms' },
  { key: 'thighs', label: 'Thighs' },
  { key: 'shoulders', label: 'Shoulders' },
  { key: 'neck', label: 'Neck' },
];

export const RANGE_OPTIONS = [
  { value: 7, label: '7D' },
  { value: 30, label: '30D' },
  { value: 90, label: '90D' },
];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'longest', label: 'Longest' },
  { value: 'calories', label: 'Most calories' },
  { value: 'title', label: 'A–Z' },
];
