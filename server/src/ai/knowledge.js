'use strict';

/**
 * Curated "important info" library for the PulseFit AI Coach.
 * Every entry is reviewed, concise and evidence-aligned. The retriever
 * (BM25 below) selects the most relevant passages for each question so the
 * LLM answers from trusted material instead of open-ended memory.
 */
const KNOWLEDGE_DOCS = [
  {
    id: 'pulsefit-overview',
    title: 'PulseFit at a glance',
    category: 'product',
    tags: ['pulsefit', 'features', 'dashboard', 'overview', 'team rylen'],
    body:
      'PulseFit is an all-in-one fitness workspace built by Team Rylen. It combines workout logging, nutrition and water tracking, body progress check-ins, goals, analytics, shareable reports, reminders, a community feed and an AI Coach. The dashboard summarises today and the current week, while Analytics shows longer-term trends. Accounts are private by default: your training, meals and measurements are only visible to you. Support is available from the Support page, by email at support@pulsefit.app, or on WhatsApp at +92 317 0236726 (wa.me/923170236726).',
  },
  {
    id: 'pulsefit-logging-workouts',
    title: 'How to log workouts and how volume is calculated',
    category: 'product',
    tags: ['workout', 'log', 'sets', 'reps', 'weight', 'volume', 'category', 'favourite'],
    body:
      'To log a workout, open Workouts or use the "Log workout" button, then add a title, category (strength, cardio, HIIT, mobility, sports or other), duration, calories burned if known, and any exercises with sets, reps, weight in kg, distance or time. Strength volume is calculated as sets × reps × weight summed across exercises. Tags and notes help searching, favourites pin sessions, and the dashboard, streak, analytics and coach update immediately. The seed demo shows the logging flow, but every account only ever reads and writes its own records.',
  },
  {
    id: 'pulsefit-nutrition-water',
    title: 'Tracking meals, macros and water in PulseFit',
    category: 'product',
    tags: ['nutrition', 'meal', 'calories', 'macros', 'protein', 'water', 'presets', 'log'],
    body:
      'Open Nutrition to log breakfast, lunch, dinner and snacks with calories, protein, carbs and fat. Quick-add presets and saved foods reduce friction, and entries can be edited or removed per day. Water is logged with quick +250 ml controls or directly in millilitres and is summed per day. Calories per gram are 4 for protein, 4 for carbs and 9 for fat. A practical hydration baseline is about 35 ml per kg of body weight, more with heat or heavy sweating. The Nutrition page shows today\'s totals against your daily targets.',
  },
  {
    id: 'pulsefit-targets',
    title: 'How PulseFit calculates calorie and macro targets',
    category: 'product',
    tags: ['calorie', 'target', 'mifflin', 'protein', 'macros', 'calculation', 'goal'],
    body:
      'PulseFit estimates resting energy with the Mifflin-St Jeor equation using your weight, height, age and gender, multiplies it by an activity factor (sedentary 1.2 up to athlete 1.9) and applies a goal adjustment: about -400 kcal for losing weight, +300 kcal for building muscle, +150 kcal for endurance, and 0 for general fitness or staying active. The result is rounded to 10 kcal and clamped between 1,400 and 4,200 kcal. Protein is set at roughly 1.7 g/kg (2.0 g/kg when building muscle), fat at 27% of calories and carbs fill the remainder. Water is about 35 ml/kg. Update your profile in Settings to recalculate.',
  },
  {
    id: 'pulsefit-progress-goals',
    title: 'Progress check-ins and goals',
    category: 'product',
    tags: ['progress', 'weight', 'measurements', 'body fat', 'goal', 'deadline', 'milestone'],
    body:
      'Progress lets you record body weight, body-fat percentage, resting heart rate, tape measurements (chest, waist, hips, arms, thighs, shoulders, neck), performance lifts and a mood note. Trends over weeks matter far more than a single reading. Goals support weight, strength, endurance, nutrition, habit and custom types, with a start value, current value, target, unit and optional deadline. Progress percentage is calculated from start to target, and reaching the target automatically marks the goal complete and sends a notification. Review goals weekly and make the next action small and specific.',
  },
  {
    id: 'pulsefit-analytics-reports',
    title: 'Analytics, reports and data export',
    category: 'product',
    tags: ['analytics', 'report', 'csv', 'pdf', 'export', 'json', 'download', 'privacy'],
    body:
      'Analytics visualises workout frequency, volume, categories, personal records, calorie balance, macro splits and progress trends over selectable ranges. The Reports & export page builds a summary and lets you download CSV files or a branded PDF report for a coach, physio or your own records. Settings → Data & account provides a complete JSON export of everything PulseFit stores about you, plus permanent account deletion behind a password confirmation. Exported data is generated for your own account only.',
  },
  {
    id: 'pulsefit-privacy-security',
    title: 'Privacy, security and what the AI Coach can see',
    category: 'product',
    tags: ['privacy', 'security', 'data', 'delete', 'account', 'cookies', 'consent', 'coach'],
    body:
      'PulseFit authenticates with a signed JWT stored in an httpOnly cookie; passwords are hashed with bcrypt and never returned to the browser. Every workout, meal, check-in, goal, reminder and ticket query is scoped to the signed-in user. Settings → Privacy controls whether your profile is public and whether progress is shared, and Settings → Data & account exports or deletes your data. The AI Coach is stateless on the server: conversation history stays in your browser only and is not stored in the PulseFit database. When you send a message, a compact summary of your own fitness data and the relevant guide excerpts are sent to the selected AI provider to generate the reply.',
  },
  {
    id: 'pulsefit-ai-coach',
    title: 'How the PulseFit AI Coach works',
    category: 'product',
    tags: ['coach', 'ai', 'groq', 'openrouter', 'rag', 'knowledge', 'rules', 'personalised'],
    body:
      'PulseFit Coach is the built-in AI fitness and nutrition coach by Team Rylen. It personalises every answer from live account data — targets, streak, recent workouts, 7-day nutrition and hydration, weight trend and active goals — and retrieves relevant passages from a curated evidence library before replying. The provider chain is Groq first, OpenRouter second and a built-in rule engine as the final fallback, so the coach keeps working even if an external provider is unavailable. Answers are intentionally short, precise and professional. The coach provides general fitness education, not medical diagnosis or treatment, and advises consulting a qualified professional for symptoms, injuries, pregnancy, medication or eating concerns.',
  },
  {
    id: 'team-rylen-contact',
    title: 'Team Rylen, ownership and contact',
    category: 'product',
    tags: ['team rylen', 'owner', 'contact', 'whatsapp', 'support', 'email', 'help', 'team'],
    body:
      'PulseFit is a product by Team Rylen, a four-person team led by Rylen (founder & team lead) that designs, engineers, tests and supports the platform end to end. For help, message Team Rylen on WhatsApp at +92 317 0236726 or open wa.me/923170236726, email support@pulsefit.app, or send a ticket from the Support page and track replies there. The seeded admin account admin@pulsefit.app is the team\'s shared product account.',
  },
  {
    id: 'admin-community-support',
    title: 'Community, notifications, reminders, support and admin',
    category: 'product',
    tags: ['community', 'post', 'like', 'reply', 'follow', 'notification', 'reminder', 'ticket', 'admin'],
    body:
      'Community lets members create posts, like and reply to threads, and follow other members; your profile and progress visibility follow Settings → Privacy. Notifications collect likes, replies, follows, goal milestones and reminders, and can be marked read individually or all at once. Reminders support recurring schedule types with days of the week and an enable toggle, and a scheduler creates in-app notifications when they are due. Support submissions become tickets that you can track on the Support page. Accounts with role admin also see an Admin console at /admin and a feedback inbox for platform stats, ticket statuses and replies; members cannot reach those routes or APIs.',
  },
  {
    id: 'progressive-overload',
    title: 'Progressive overload: the driver of long-term progress',
    category: 'training',
    tags: ['progressive', 'overload', 'strength', 'muscle', 'plateau', 'reps', 'weight', 'rpe'],
    body:
      'Muscles and strength adapt when training demand gradually rises. Choose one or two levers at a time: add a rep or two per set, add a small amount of weight (often 1–2.5 kg on upper-body lifts and 2.5–5 kg on lower-body lifts), add a set, or slightly shorten rest. Work in a repeatable rep range, keep most sets at a perceived effort of about RPE 6–8 (roughly 2–4 reps in reserve), and use a double-progression approach: stay at a weight until you hit the top of the rep range on all sets, then increase weight and drop back to the bottom of the range. Track sessions so you know when to progress; if progress stalls for 3–4 weeks alongside poor sleep, stress or a calorie deficit, check recovery before adding more volume.',
  },
  {
    id: 'strength-training-basics',
    title: 'Strength training basics: sets, reps, rest and form',
    category: 'training',
    tags: ['strength', 'sets', 'reps', 'rest', 'compound', 'bench', 'squat', 'deadlift', 'form'],
    body:
      'For general strength, prioritise compound movements such as squats, hinges (deadlift or hip thrust), presses, rows and pull-downs, plus carries and core work. Heavy strength work commonly uses 3–5 sets of 3–6 reps with 2–3 minutes rest; hypertrophy-focused work uses 3–4 sets of 6–12 reps with about 60–120 seconds rest. Warm up with light cardio and 2–3 ramp-up sets on the first exercise. Choose a load you can lift with controlled technique and a consistent range of motion, and stop a set when form breaks down. Beginners often do well with 2–3 full-body sessions per week before adding splits.',
  },
  {
    id: 'hypertrophy-volume',
    title: 'Building muscle: weekly volume, frequency and effort',
    category: 'training',
    tags: ['muscle', 'hypertrophy', 'volume', 'sets', 'frequency', 'bulk', 'protein', 'failure'],
    body:
      'Muscle growth responds best to roughly 10–20 challenging sets per muscle group per week, ideally spread across two or more sessions, though beginners can grow on the lower end. Use exercises that train each muscle through a full range of motion, take most sets to about 1–3 reps in reserve, and apply progressive overload over time. Training closer to muscular failure occasionally is fine but adds fatigue, so keep form strict. Pair resistance training with a modest calorie surplus, 1.6–2.2 g of protein per kg of body weight per day, and 7–9 hours of sleep. More volume is not automatically better if recovery, joints or sleep suffer.',
  },
  {
    id: 'beginner-full-body',
    title: 'A simple beginner full-body routine',
    category: 'training',
    tags: ['beginner', 'routine', 'full body', 'plan', 'start', 'schedule', 'workout'],
    body:
      'A practical starting point is three full-body sessions per week on non-consecutive days, each lasting 30–45 minutes. Pick one movement per pattern: a squat (goblet or back squat), a hinge (Romanian deadlift or hip thrust), a horizontal push (push-up or bench press), a horizontal pull (row), a vertical pull if available (lat pull-down or assisted pull-up), plus a core exercise and optional carry. Start with 2–3 sets of 8–12 reps at an effort where you could do 2–3 more reps with good form. Add 5–10 minutes of brisk walking on other days. Master technique and consistency for 4–6 weeks before chasing heavier loads.',
  },
  {
    id: 'cardio-endurance',
    title: 'Cardio and endurance: how much and how hard',
    category: 'training',
    tags: ['cardio', 'running', 'endurance', 'zone 2', 'steps', 'cycling', 'swimming', 'marathon', '5k'],
    body:
      'For general health, aim for about 150 minutes of moderate cardio per week (you can talk in short sentences) or 75 minutes of vigorous cardio, plus two strength sessions. Endurance athletes should keep roughly 80% of training easy at conversational pace and 20% harder, and increase weekly volume gradually — commonly no more than about 10% per week. Beginners can alternate short easy runs or walks with a 5–10 minute warm-up and cool-down. Use the talk test to judge easy effort, and remember that easy sessions build the aerobic base that lets hard sessions be productive.',
  },
  {
    id: 'hiit-recovery',
    title: 'HIIT: effective but easy to overdo',
    category: 'training',
    tags: ['hiit', 'intervals', 'sprints', 'fat loss', 'cardio', 'time', 'recovery'],
    body:
      'High-intensity interval training alternates short hard efforts with recovery and can improve fitness quickly in less time. A sustainable dose for most people is one to two sessions per week of roughly 10–20 minutes of intervals, for example 8–10 rounds of 30 seconds hard and 60–90 seconds easy, or 4–6 rounds of 2 minutes hard with 2 minutes recovery. Keep at least one easy day or strengthening day between hard sessions, warm up thoroughly, and avoid stacking HIIT on top of heavy leg days. HIIT is optional, not mandatory for fat loss; total activity, nutrition and recovery do most of the work.',
  },
  {
    id: 'mobility-warmup',
    title: 'Warm-ups, cool-downs and mobility',
    category: 'training',
    tags: ['mobility', 'stretch', 'stretching', 'warm up', 'cool down', 'flexibility', 'routine'],
    body:
      'A good warm-up raises body temperature and rehearses the movements you are about to train: 5–10 minutes of easy cardio, dynamic drills such as leg swings, arm circles, bodyweight squats and band work, then ramp-up sets on the first lift. Save long static stretches for after training or a separate session, where 30–60 seconds per stretch feels comfortable. Two to three short mobility sessions per week can improve range of motion, especially for hips, thoracic spine and ankles. Consistency beats aggressive stretching; never force a joint into sharp pain.',
  },
  {
    id: 'rest-recovery-sleep',
    title: 'Recovery, sleep and deloads',
    category: 'recovery',
    tags: ['recovery', 'sleep', 'rest', 'deload', 'fatigue', 'sore', 'tired', 'stress', 'heart rate'],
    body:
      'Adaptation happens during recovery. Most adults benefit from 7–9 hours of sleep, consistent bed and wake times, and at least one easier day each week. Rest days can include walking, easy cycling, mobility or stretching. Signs that you need more recovery include rising resting heart rate, persistent fatigue, poor sleep, irritability, declining performance or lingering soreness. A deload — roughly one week at about half the usual volume or noticeably lighter loads — often restores performance when training has been hard for several weeks. Prioritise protein, hydration and sleep before adding supplements or more sessions.',
  },
  {
    id: 'soreness-pain-redflags',
    title: 'Muscle soreness vs pain and warning signs',
    category: 'safety',
    tags: ['sore', 'soreness', 'doms', 'pain', 'hurt', 'injury', 'chest pain', 'dizzy', 'red flags'],
    body:
      'Delayed-onset muscle soreness (DOMS) is common 12–72 hours after new or challenging exercise; it feels like general muscle tenderness, improves with gentle movement and settles within a few days. Sharp, stabbing or joint-line pain, swelling, bruising, numbness, or pain that worsens with each session is different and should not be trained through. Stop exercising and seek urgent medical care for chest pain or pressure, fainting, severe shortness of breath, sudden weakness on one side, confusion, or coughing blood. For persistent pain, an injury or any symptom that worries you, consult a doctor, physiotherapist or other qualified clinician — an AI coach cannot diagnose or treat.',
  },
  {
    id: 'calorie-deficit-weight-loss',
    title: 'Fat loss: a sensible calorie deficit',
    category: 'nutrition',
    tags: ['lose', 'weight', 'fat', 'deficit', 'cut', 'calorie', 'kg', 'scale', 'lean'],
    body:
      'Fat loss requires a sustained calorie deficit. A deficit of roughly 300–600 kcal per day typically produces 0.25–0.5 kg of loss per week (about 0.5–1% of body weight), which is sustainable for most people. Keep protein relatively high at 1.6–2.2 g per kg per day, include resistance training two to four times per week to protect muscle, and prioritise fibre-rich vegetables, fruit, lean proteins and whole grains for fullness. Very low intakes (for example under about 1,200–1,500 kcal per day depending on body size) should only be supervised by a professional. Avoid crash diets and punishing cardio; adherence across weeks matters more than perfection on any single day.',
  },
  {
    id: 'calorie-surplus-muscle-gain',
    title: 'Lean gaining: calories and pace for muscle gain',
    category: 'nutrition',
    tags: ['muscle', 'gain', 'surplus', 'bulk', 'calorie', 'weight', 'protein', 'lean', 'gain'],
    body:
      'Building muscle is slow and works best with a small, consistent calorie surplus. Many lifters do well with roughly 200–400 kcal above maintenance and a gain of around 0.25–0.5% of body weight per month, adjusting based on waist measurements, strength progress and how clothes fit. Pair the surplus with progressive resistance training, 1.6–2.2 g of protein per kg per day, and adequate sleep. Spread protein across three to five meals with roughly 20–40 g per meal. Very large surpluses mostly add fat and can obscure progress; if you are unsure of your maintenance intake, track weight and intake for two to three weeks before increasing calories.',
  },
  {
    id: 'protein-guide',
    title: 'Protein: how much, when and from where',
    category: 'nutrition',
    tags: ['protein', 'whey', 'eggs', 'chicken', 'tofu', 'lentils', 'grams', 'muscle', 'hunger'],
    body:
      'Most active adults do well with 1.6–2.2 g of protein per kg of body weight per day, which supports muscle repair, strength gains and appetite control during fat loss. Splitting it across three to five meals of about 20–40 g each is practical. Whole-food options include chicken, fish, lean red meat, eggs, Greek yogurt or cottage cheese, milk, tofu, tempeh, lentils, beans and edamame; plant eaters should include a variety across the day. Whey or other protein powder is simply a convenient way to close a gap, not a requirement. For most people without kidney disease, these intakes are safe; anyone with a medical condition should confirm targets with their clinician or dietitian.',
  },
  {
    id: 'hydration-guide',
    title: 'Hydration: baseline needs and exercise',
    category: 'nutrition',
    tags: ['water', 'hydration', 'drink', 'fluid', 'ml', 'litre', 'workout', 'sweat', 'electrolytes'],
    body:
      'A reasonable daily starting point is around 35 ml of fluid per kg of body weight, which is about 2.5–2.8 litres for an 75–80 kg person, and more in heat, at altitude or with heavy sweating. Around 500–750 ml in the 2 hours before a workout and 500–1,000 ml per hour during long or sweaty sessions is a practical guide. For most activity under about 60–90 minutes, water is sufficient; electrolytes can help with longer or very hot sessions or if you sweat heavily. Urine that is pale yellow is a simple check. Spread intake through the day and adjust for illness, pregnancy or fluid-restricted medical conditions with your doctor.',
  },
  {
    id: 'meal-timing',
    title: 'Meal timing around training',
    category: 'nutrition',
    tags: ['meal', 'timing', 'pre workout', 'post workout', 'carbs', 'protein', 'breakfast', 'fasted'],
    body:
      'Total daily energy and protein intake matter most, but timing can support performance and comfort. A mixed meal with carbs and 20–40 g of protein about 1–3 hours before training works well for most people; if you train within an hour of eating, choose something smaller and lower in fat and fibre. After training, a meal containing protein and carbs within a few hours is enough — the narrow "anabolic window" does not require a shake the moment you finish. Eating a protein-containing breakfast helps many people hit daily protein targets, and evening protein before bed is fine if it does not disturb sleep. Train fasted only if you genuinely prefer it and your sessions still go well.',
  },
  {
    id: 'fibre-micros-alcohol',
    title: 'Fibre, food quality and alcohol',
    category: 'nutrition',
    tags: ['fibre', 'fiber', 'vegetables', 'alcohol', 'sugar', 'processed', 'food', 'diet', 'quality'],
    body:
      'Aim for roughly 25–35 g of fibre per day from vegetables, fruit, beans, lentils, oats, nuts and whole grains; it supports digestion, heart health and fullness in a calorie deficit. Build most meals around minimally processed foods, include protein and produce at each meal, and leave room for foods you enjoy so the pattern lasts. There are no forbidden foods, and an 80/20 approach is easier to sustain than rigid "clean eating". Alcohol adds calories, can worsen sleep and recovery and often increases appetite; keep it modest, especially around key sessions. If you have a medical condition, food allergy or history of disordered eating, get individual advice from a qualified professional.',
  },
  {
    id: 'weight-fluctuation-plateau',
    title: 'Weight fluctuations and breaking a plateau',
    category: 'nutrition',
    tags: ['plateau', 'stuck', 'weight', 'scale', 'fluctuation', 'water', 'trend', 'progress', 'stall'],
    body:
      'Day-to-day body weight can swing by 1–2 kg or more from water, sodium, carbohydrate intake, bowel contents, travel, hormones and training inflammation. Judge progress from weekly averages and measurements over at least three to four weeks, not a single weigh-in. If progress has genuinely stalled for 3–4 weeks, first check that logging is accurate and portion sizes have not crept up, then make a small adjustment: for fat loss, reduce intake by about 100–200 kcal or add 1,000–2,000 daily steps; for muscle gain, add about 100–200 kcal if weight and lifts have not moved. If training progress stalls, review sleep, stress, protein and programme progression, or take a deload week before changing everything.',
  },
  {
    id: 'supplements-evidence',
    title: 'Supplements with useful evidence',
    category: 'nutrition',
    tags: ['supplement', 'creatine', 'whey', 'caffeine', 'vitamin d', 'protein', 'pills', 'fat burner'],
    body:
      'A small number of supplements have solid evidence for active people: creatine monohydrate at 3–5 g per day improves high-intensity performance and lean mass when combined with training; whey or plant protein powder is a convenient way to meet protein needs; caffeine (about 3–6 mg/kg, taken 30–60 minutes before exercise) can help performance and alertness. Vitamin D or iron are worth correcting only if a clinician confirms a deficiency or need, and multivitamins are not a substitute for a varied diet. Fat burners and most "testosterone boosters" are not worth the money or risk. Check with a doctor or pharmacist before starting anything if you take medication, are pregnant or have a health condition.',
  },
  {
    id: 'habits-motivation-streak',
    title: 'Building habits that survive a busy week',
    category: 'mindset',
    tags: ['habit', 'motivation', 'streak', 'consistent', 'discipline', 'lazy', 'skip', 'missed', 'adherence'],
    body:
      'Consistency is built from small, repeatable actions rather than motivation. Make the next session specific: decide the time, place and a minimum version (for example a 15-minute session or a walk) that still counts on hard days. Stack a new habit onto something you already do, such as logging tomorrow\'s breakfast with your evening tea or packing gym clothes beside your work bag. A simple rule is not to miss twice in a row; a streak is a helpful signal, not a moral score. Plan one rest day and an easier week in advance, and review your week briefly to see what helped you show up.',
  },
  {
    id: 'stress-wellbeing',
    title: 'Managing stress, low mood and overwhelm',
    category: 'mindset',
    tags: ['stress', 'anxiety', 'mood', 'overwhelm', 'burnout', 'sleep', 'wellbeing', 'sad', 'motivation'],
    body:
      'Training and good food can support mental health, but they are not a substitute for care. When stress is high, protect sleep and keep movement realistic — a 10–20 minute walk or an easy session often helps more than forcing a hard workout. Try simple breathing for 3–5 minutes, limit late caffeine and alcohol, and reduce optional commitments where you can. If low mood, anxiety, poor sleep or loss of interest lasts more than a couple of weeks, or affects daily life, talk to a doctor, counsellor or another qualified professional. If you feel unsafe or have thoughts of harming yourself, contact local emergency services or a crisis line right away.',
  },
  {
    id: 'special-populations-medical',
    title: 'When to get medical or professional clearance first',
    category: 'safety',
    tags: ['pregnant', 'pregnancy', 'medical', 'condition', 'diabetes', 'blood pressure', 'heart', 'medication', 'surgery', 'eating disorder'],
    body:
      'The coach gives general education and cannot diagnose or treat any condition. Get individual advice from a doctor, physiotherapist or registered dietitian before changing training or nutrition if you are pregnant or postpartum, have a heart, kidney, liver or metabolic condition, diabetes, high or low blood pressure, have had surgery, take regular medication, or have a history of an eating disorder or disordered eating. Seek clearance for exercise after illness, surgery, fainting, unexplained weight loss or chest symptoms. If you have an eating disorder or feel distressed around food, body weight or exercise, reach out to a qualified professional and consider pausing calorie or weight targets.',
  },
];

// ── Tokenisation (with light stemming + domain aliases) ──────────────────
const STOPWORDS = new Set([
  'a','an','and','are','as','at','be','been','but','by','can','could','did','do','does','for','from','had','has','have','he','her','here','him','his','how','i','if','in','into','is','it','its','just','me','more','most','my','no','not','of','on','or','our','out','should','so','some','such','than','that','the','their','them','then','there','these','they','this','those','to','too','up','very','was','we','were','what','when','where','which','who','why','will','with','would','you','your','about','after','before','over','under','between','also','any','all','am','im','ive','id','ill','get','got','give','tell','want','need','please','thanks','hi','hello','hey','much','many','like','really','okay','ok','down','up','next','today','tomorrow','now','still','anything','something','able','way',
]);

const ALIASES = {
  hydration: 'hydrate', hydrating: 'hydrate', hydrated: 'hydrate', water: 'hydrate', fluids: 'hydrate', fluid: 'hydrate', drink: 'hydrate', drinks: 'hydrate', drinking: 'hydrate', thirsty: 'hydrate',
  training: 'train', trained: 'train', trains: 'train', gym: 'workout', exercising: 'exercise', workout: 'workout',
  calories: 'calorie', kcal: 'calorie', eating: 'nutrition', eaten: 'nutrition', eat: 'nutrition', foods: 'nutrition', food: 'nutrition', meals: 'nutrition', meal: 'nutrition', snacks: 'nutrition', snack: 'nutrition', diet: 'nutrition', diets: 'nutrition',
  logging: 'log', logged: 'log', logs: 'log', tracking: 'track', tracked: 'track', records: 'record',
  weighing: 'weigh', running: 'run', runs: 'run', sleeping: 'sleep', slept: 'sleep', rested: 'rest', sore: 'soreness',
  plans: 'plan', planning: 'plan', routines: 'routine', lifted: 'lift', lifting: 'lift', stronger: 'strength',
  injured: 'injury', injuries: 'injury', hurting: 'hurt', hurts: 'hurt', pains: 'pain', aching: 'ache', ached: 'ache',
  proteins: 'protein', carbs: 'carb', carbohydrate: 'carb', carbohydrates: 'carb', fats: 'fat',
  exporting: 'export', exports: 'export', reports: 'report', deleting: 'delete', deleted: 'delete', privacy: 'private',
  goals: 'goal', targets: 'target', targeting: 'target', supplements: 'supplement', stretches: 'stretch', stretching: 'stretch',
};

function stem(word) {
  let w = word;
  if (w.length > 4 && w.endsWith('ies')) w = `${w.slice(0, -3)}y`;
  else if (w.length > 4 && w.endsWith('ied')) w = `${w.slice(0, -3)}y`;
  else if (w.length > 5 && w.endsWith('ing')) {
    w = w.slice(0, -3);
    if (w.length > 2 && w[w.length - 1] === w[w.length - 2]) w = w.slice(0, -1);
  } else if (w.length > 4 && w.endsWith('ed')) {
    w = w.slice(0, -2);
    if (w.length > 2 && w[w.length - 1] === w[w.length - 2]) w = w.slice(0, -1);
  } else if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us')) {
    w = w.slice(0, -1);
  }
  if (w.length > 4 && w.endsWith('e')) w = w.slice(0, -1);
  if (w.length > 3 && w.endsWith('y')) w = `${w.slice(0, -1)}i`;
  return w;
}

function rawTokens(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter(Boolean);
}

function tokenize(text) {
  const out = [];
  for (const raw of rawTokens(text)) {
    if (raw.length < 2 || STOPWORDS.has(raw)) continue;
    if (/^\d+$/.test(raw)) continue;
    out.push(stem(ALIASES[raw] || raw));
  }
  return out;
}

// ── BM25 index over the curated chunks ────────────────────────────────────
const K1 = 1.4;
const B = 0.7;

function buildIndex() {
  const entries = KNOWLEDGE_DOCS.map((doc) => {
    const indexedText = `${doc.title} ${doc.tags.join(' ')} ${doc.body}`;
    const tokens = tokenize(indexedText);
    const tf = new Map();
    tokens.forEach((token) => tf.set(token, (tf.get(token) || 0) + 1));
    return {
      doc,
      tf,
      length: tokens.length,
      titleTokens: new Set(tokenize(doc.title)),
      tagTokens: new Set(tokenize(doc.tags.join(' '))),
    };
  });

  const df = new Map();
  entries.forEach((entry) => {
    entry.tf.forEach((_count, token) => df.set(token, (df.get(token) || 0) + 1));
  });

  const avgdl = entries.reduce((sum, entry) => sum + entry.length, 0) / Math.max(1, entries.length);
  return { entries, df, avgdl, N: entries.length };
}

const INDEX = buildIndex();

/**
 * Retrieve the top-k curated passages for a query using BM25.
 * @param {string} query
 * @param {{ limit?: number, minScore?: number }} [options]
 * @returns {{ id: string, title: string, category: string, body: string, score: number }[]}
 */
function retrieveKnowledge(query, options = {}) {
  const limit = Math.max(1, Math.min(8, Number(options.limit) || 4));
  const minScore = Number.isFinite(options.minScore) ? options.minScore : 0.01;
  const queryTokens = tokenize(query).slice(0, 40);
  if (!queryTokens.length) return [];

  const queryTf = new Map();
  queryTokens.forEach((token) => queryTf.set(token, (queryTf.get(token) || 0) + 1));

  // For "how much / how many X" questions, X is the subject of the question.
  // Give passages that name X in their title an extra topical boost.
  const focusMatch = String(query || '').toLowerCase().match(/\bhow (?:much|many|often|long)\s+([a-z]+)/);
  const focusRaw = focusMatch ? focusMatch[1] : null;
  const focusToken =
    focusRaw && focusRaw.length >= 3 && !STOPWORDS.has(focusRaw) ? stem(ALIASES[focusRaw] || focusRaw) : null;

  const scored = INDEX.entries.map((entry) => {
    let score = 0;
    for (const [token, qtf] of queryTf) {
      const freq = entry.tf.get(token);
      if (!freq) continue;
      const df = INDEX.df.get(token) || 0;
      const idf = Math.log(1 + (INDEX.N - df + 0.5) / (df + 0.5));
      const denom = freq + K1 * (1 - B + (B * entry.length) / INDEX.avgdl);
      score += qtf * idf * ((freq * (K1 + 1)) / denom);
    }
    // Strong topical signal when the query matches the chunk's title or tags.
    for (const [token, qtf] of queryTf) {
      const df = INDEX.df.get(token) || 0;
      const idf = Math.log(1 + (INDEX.N - df + 0.5) / (df + 0.5));
      if (entry.titleTokens.has(token)) score += qtf * idf * 3.5;
      if (entry.tagTokens.has(token)) score += qtf * idf * 1.2;
      if (focusToken && token === focusToken && entry.titleTokens.has(token)) score += idf * 2.2;
    }
    return { doc: entry.doc, score: Math.round(score * 100) / 100 };
  });

  return scored
    .filter((item) => item.score >= minScore)
    .sort((a, b) => b.score - a.score || a.doc.id.localeCompare(b.doc.id))
    .slice(0, limit)
    .map((item) => ({
      id: item.doc.id,
      title: item.doc.title,
      category: item.doc.category,
      body: item.doc.body,
      score: item.score,
    }));
}

function getKnowledgeStats() {
  return {
    documents: KNOWLEDGE_DOCS.length,
    chunks: INDEX.entries.length,
    categories: [...new Set(KNOWLEDGE_DOCS.map((doc) => doc.category))],
    tokens: INDEX.entries.reduce((sum, entry) => sum + entry.length, 0),
  };
}

module.exports = { KNOWLEDGE_DOCS, retrieveKnowledge, getKnowledgeStats, tokenize };
