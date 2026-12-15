import {
  Activity,
  Apple,
  BellRing,
  Cookie,
  Dumbbell,
  Flame,
  Heart,
  HeartPulse,
  MessageCircle,
  Moon,
  Repeat,
  Scale,
  Sparkles,
  StretchHorizontal,
  Sun,
  Sunrise,
  Target,
  Timer,
  Trophy,
  UserPlus,
  Waves,
} from 'lucide-react';

export const CATEGORY_ICONS = {
  strength: Dumbbell,
  cardio: HeartPulse,
  hiit: Flame,
  mobility: StretchHorizontal,
  sports: Trophy,
  other: Activity,
};

export const MEAL_ICONS = {
  breakfast: Sunrise,
  lunch: Sun,
  dinner: Moon,
  snack: Cookie,
};

export const GOAL_ICONS = {
  weight: Scale,
  strength: Dumbbell,
  endurance: Timer,
  nutrition: Apple,
  habit: Repeat,
  custom: Target,
};

export const NOTIFICATION_ICONS = {
  workout: Dumbbell,
  goal: Target,
  follower: UserPlus,
  reply: MessageCircle,
  like: Heart,
  system: Sparkles,
  reminder: BellRing,
};

export const REMINDER_ICONS = {
  workout: Dumbbell,
  meal: Apple,
  water: Waves,
  goal: Target,
  custom: BellRing,
};
