'use strict';

/**
 * Built-in rule-based coach — the final fallback in the provider chain.
 * It never calls the network and always answers from the member's live
 * context, so the coach keeps working when external providers are down,
 * rate-limited or not configured.
 */

const fmt = (value) => Math.round(Number(value) || 0).toLocaleString('en-US');
const litres = (ml) => (Number(ml || 0) / 1000).toFixed(1);
const trendText = (change) => {
  if (change === null || change === undefined) return null;
  const value = Number(change);
  if (Math.abs(value) < 0.2) return 'stable';
  return `${value > 0 ? 'up' : 'down'} ${Math.abs(value).toFixed(1)} kg`;
};

const ACUTE_RED_FLAGS =
  /\b(chest (pain|pressure|tightness)|pain in (my |the )?(chest|arm|jaw)|can('?t| not) breathe|severe shortness of breath|breathless at rest|fainting|fainted|passed out|passed away|coughing blood|coughing up blood|sudden weakness|numbness on one side|slurred speech|severe headache|worst headache|suicid|kill myself|self[- ]harm|end my life|harm myself|severe abdominal pain)\b/i;

const MEDICAL_FLAGS =
  /\b(pregnan\w*|postpartum|breastfeeding|diabet\w*|blood pressure|hypertension|heart (condition|disease|problem)|kidney (disease|condition)|liver (disease|condition)|medication|medicines?|surgery|operation|eating disorder|anorexia|bulimia|disordered eating|bingeing|purging|underweight|anxiety|depress\w*|panic attack|cancer|chemotherapy)\b/i;

const INJURY_FLAGS =
  /\b(injur\w*|sprain\w*|strain\w*|fractur\w*|torn|swollen|swelling|sharp pain|joint pain|knee pain|back pain|shoulder pain|ankle pain|wrist pain|elbow pain|hip pain|neck pain|shin splints|tendonitis|tendinitis|hurts?|hurting|painful|pain)\b/i;

const ACUTE_REPLY =
  'This may need urgent medical attention. Stop exercising and contact your local emergency services or a healthcare professional now. I cannot diagnose symptoms or replace medical care.';

function injuryReply() {
  return 'I can\'t diagnose an injury. Stop the movement that causes sharp or joint pain, avoid loading it heavily and use pain-free alternatives in the meantime. If pain is severe, there is swelling, instability or it lasts more than a few days, see a physiotherapist or doctor before returning to that exercise.';
}

function medicalReply() {
  return 'With a medical condition, pregnancy, medication or a history of disordered eating, get individual clearance from your doctor or a registered dietitian before changing training or nutrition. I can still help you log meals, track gentle activity and keep habits consistent — please avoid calorie targets or aggressive plans until your clinician agrees.';
}

const APP_INTENT =
  /\b(pulsefit|dashboard|analytics page|settings|export|reports?|csv|pdf|json|delete (my )?account|privacy|reminders?|notifications?|community (page|post|feed)|admin (console|panel|dashboard)|tickets?|whatsapp|contact (you|team|support)|email (you|support)|team rylen|who (built|made|owns|created)|support (page|team|ticket)|get support|send (a )?ticket|ai coach|how do you work|what can you do|how are you powered|which ai|what model)\b/i;

const APP_ACTION =
  /\b(log|logging|track|tracking|record)\b[^.?!]{0,30}\b(workout|meal|food|water|weight|progress|exercise|calorie|calories)\b/i;

const APP_ADD =
  /\b(add|enter)\b (a |an |my |some )?(workout|meal|food|water|weight entry|exercise|calories)\b/i;

const APP_HOWTO =
  /\bhow (do|can) i\b[^.?!]{0,40}\b(log|record|export|delete|change|reset|track|download)\b/i;

const APP_WHERE =
  /\bwhere (do|can) i\b[^.?!]{0,40}\b(log|add|find|see|export|change)\b/i;

function isAppQuestion(text) {
  return (
    APP_INTENT.test(text) ||
    APP_ACTION.test(text) ||
    APP_ADD.test(text) ||
    APP_HOWTO.test(text) ||
    APP_WHERE.test(text)
  );
}

function appHelpAnswer(text, ctx) {
  const { profile, targets, today, week, streak, nutrition7d, progress } = ctx;

  if (/\b(whatsapp|contact|email|team rylen|who (built|made|owns|created)|owner|support (page|team|ticket)|get support|send (a )?ticket|phone|human)\b/i.test(text)) {
    return 'PulseFit is a product by Team Rylen — Muhammad Bilawal (Full-Stack Engineering), Jan Muhammad (Backend & Data), Muhammad Ismail (Frontend & Experience) and Mukesh (Quality & Delivery). For help, message the team on WhatsApp at +92 317 0236726 (wa.me/923170236726), email support@pulsefit.app, or send a ticket from the Support page.';
  }

  if (/\b(export|download|report|csv|pdf|json|delete (my )?account|close my account)\b/i.test(text)) {
    return 'Use Reports & export in the sidebar to build CSV or branded PDF reports for your workouts, nutrition and progress. Settings → Data & account downloads a full JSON export or permanently deletes your account after password confirmation.';
  }

  if (/\b(privacy|private|security|secure|who can see|data (safe|stored|protected))\b/i.test(text)) {
    return 'Your workouts, meals, check-ins and goals are private to your account, and Settings → Privacy controls profile visibility. Settings → Data & account exports or deletes everything. The AI Coach is stateless: chats are not saved in PulseFit\'s database, and only a compact summary of your own logs plus your message is sent to generate a reply.';
  }

  if (/\b(reminder|notification|alert|nudge)\b/i.test(text)) {
    return 'Create recurring reminders on the Reminders page — choose a type, time and days, and toggle them on or off. PulseFit\'s scheduler turns due reminders into in-app notifications; manage which alerts you receive in Settings → Notifications.';
  }

  if (/\b(community|post|comment|reply|follow|friend|share)\b/i.test(text)) {
    return 'Open Community to share a post, like or reply to threads and follow other members. Your profile visibility follows Settings → Privacy. Only share what you are comfortable making public, and keep advice supportive and safe.';
  }

  if (/\b(admin|moderat|feedback inbox|platform stats)\b/i.test(text)) {
    return 'The Admin console at /admin is visible only to accounts with the admin role (the seeded Team Rylen account, admin@pulsefit.app). Admins see platform stats, the support ticket queue and can reply or change ticket status; regular member accounts cannot open those routes or APIs.';
  }

  if (/\b(ai coach|how do you work|what can you do|how are you powered|which ai|what model|how are you built|provider)\b/i.test(text)) {
    return `I'm PulseFit Coach by Team Rylen. I answer from your live logs — targets, streak, recent workouts, nutrition, hydration, weight trend and goals — plus a curated evidence library. Requests use Groq first, then OpenRouter, then a built-in rule engine, so I keep working if a provider is unavailable. I keep replies short and general; I don't replace medical advice.`;
  }

  if (/\b(water|hydrate|hydration|drink)\b/i.test(text)) {
    return `To log water, open Nutrition and use the +250 ml controls or enter millilitres directly. You've logged ${litres(today.waterMl)} L of your ${litres(targets.waterMl)} L target today — ${litres(today.waterRemainingMl)} L to go.`;
  }

  if (/\b(meal|food|calorie|calories|macro|protein|snack|breakfast|lunch|dinner)\b/i.test(text)) {
    return `Open Nutrition to add meals by type (breakfast, lunch, dinner, snack) with calories and macros; presets and saved foods make it faster. You've logged ${fmt(today.nutrition.calories)} of ${fmt(targets.calories)} kcal and ${today.nutrition.protein} of ${targets.protein} g protein today.`;
  }

  if (/\b(weight|progress|check[- ]?in|measurement|body fat|weigh)\b/i.test(text)) {
    return 'Record weight, body-fat percentage, measurements, performance lifts and a mood note on the Progress page. Trends over several weeks matter more than one reading. Your latest logged weight is ' +
      (progress?.weightKg !== null && progress?.weightKg !== undefined ? `${progress.weightKg} kg` : 'not recorded yet') + '.';
  }

  if (/\b(goal|target|deadline|milestone)\b/i.test(text) && /\b(set|create|add|edit|update|manage|how)\b/i.test(text)) {
    return 'Open Goals and choose a type (weight, strength, endurance, nutrition, habit or custom), then set start and target values with an optional deadline. PulseFit tracks progress automatically, marks the goal complete when reached and sends a notification.';
  }

  if (/\b(workout|exercise|training|session|gym|log)\b/i.test(text)) {
    return `To log a workout, open Workouts or tap Log workout, then add a title, category, duration and exercises with sets, reps and weight. Volume is calculated as sets × reps × weight. You have ${week.sessions} session${week.sessions === 1 ? '' : 's'} logged this week and a ${streak}-day streak.`;
  }

  return `PulseFit brings workouts, nutrition, water, progress, goals, community, reminders and reports into one workspace. Tell me what you want to do — log a workout, check your calories, review progress or export data — and I'll point you to the right place. Right now you're at ${fmt(today.nutrition.calories)} of ${fmt(targets.calories)} kcal today with a ${streak}-day streak.`;
}

function greetingAnswer(ctx) {
  const { profile, today, targets, week, streak } = ctx;
  if (week.sessions > 0 || today.nutrition.entries > 0) {
    return `Hi ${profile.firstName}. You're on a ${streak}-day streak with ${week.sessions} session${week.sessions === 1 ? '' : 's'} logged this week and ${fmt(today.nutrition.calories)} of ${fmt(targets.calories)} kcal logged today. What would you like help with — training, nutrition, recovery or your progress?`;
  }
  return `Hi ${profile.firstName}. I'm your PulseFit Coach. Ask me about training, nutrition, recovery or your progress, and I'll use your live logs to give you a short, practical answer.`;
}

function proteinAnswer(ctx) {
  const { targets, today, nutrition7d, profile } = ctx;
  const target = targets.protein;
  const logged = today.nutrition.protein;
  const remaining = today.nutrition.proteinRemaining;
  if (today.nutrition.entries === 0) {
    return `Your daily protein target is ${target} g. Nothing is logged yet today, so spread about ${Math.round(target / 4)} g across 4 meals — for example eggs or Greek yogurt at breakfast, chicken or tofu with lunch, lentils or fish at dinner, and a dairy or whey top-up if needed.`;
  }
  if (remaining > 5) {
    const nextMeal = Math.round(Math.min(40, Math.max(20, remaining)));
    return `You've logged ${logged} g of your ${target} g protein target, leaving ${remaining} g. Add a meal with roughly ${nextMeal} g of protein — for example chicken or tofu with lentils, fish with Greek yogurt, or eggs with cottage cheese. Spread intake across 3–5 meals of 20–40 g.`;
  }
  const avg = nutrition7d.loggedDays ? ` Your 7-day average is ${nutrition7d.avgProtein} g.` : '';
  return `You're at ${logged} g against a ${target} g protein target — on track for your ${profile.goalLabel} goal. Keep spreading protein across 3–5 meals and prioritise whole sources.${avg}`;
}

function hydrationAnswer(ctx) {
  const { targets, today, hydration7d } = ctx;
  const target = targets.waterMl;
  const logged = today.waterMl;
  if (logged === 0) {
    return `Nothing is logged yet today. Your hydration target is ${litres(target)} L (about ${Math.max(4, Math.round(target / 250))} glasses). Sip steadily through the day and add 500–750 ml around your next workout. Pale-yellow urine is a reasonable check.`;
  }
  if (logged < target) {
    const avg = hydration7d.loggedDays ? ` Your 7-day average is ${litres(hydration7d.avgWaterMl)} L.` : '';
    return `You've logged ${litres(logged)} L of your ${litres(target)} L target, leaving ${litres(target - logged)} L. Sip steadily rather than all at once and add 500–750 ml around training.${avg}`;
  }
  return `You've logged ${litres(logged)} L against a ${litres(target)} L target — on track. Keep sipping through the day and add extra fluid in heat or after heavy sweating.`;
}

function foodAnswer(ctx, text) {
  const { targets, today, nutrition7d, profile } = ctx;
  const t = today.nutrition;
  const targetWord = profile.goalLabel;
  if (t.entries === 0) {
    return `Nothing is logged yet today. Your target is ${fmt(targets.calories)} kcal with ${targets.protein} g protein, ${targets.carbs} g carbs and ${targets.fat} g fat for your ${targetWord} goal. Build each meal around a protein source, vegetables and a fist-sized portion of carbs, and log as you go so the week's average stays on track.`;
  }
  const remaining = t.caloriesRemaining;
  const avgLine = nutrition7d.loggedDays
    ? ` Across ${nutrition7d.loggedDays} logged day${nutrition7d.loggedDays === 1 ? '' : 's'} this week you averaged ${fmt(nutrition7d.avgCalories)} kcal and ${nutrition7d.avgProtein} g protein.`
    : '';
  if (remaining > 120) {
    return `You've logged ${fmt(t.calories)} of ${fmt(targets.calories)} kcal today, leaving about ${fmt(remaining)} kcal and ${t.proteinRemaining} g protein. A useful next meal is a palm-sized lean protein source with vegetables and a fist-sized portion of rice, potatoes or whole grains; close any remaining protein with yogurt, eggs or a shake.${avgLine}`;
  }
  if (remaining < -120) {
    return `You're ${fmt(Math.abs(remaining))} kcal above your ${fmt(targets.calories)} kcal target today. One higher day is not a problem — return to your usual portions tomorrow, prioritise protein and vegetables, and keep logging so your weekly average stays close to target.${avgLine}`;
  }
  return `You're within ${fmt(Math.abs(Math.min(0, remaining)))} kcal of your ${fmt(targets.calories)} kcal target today with ${t.proteinRemaining} g protein remaining. Choose a light protein-rich option if you're hungry, such as Greek yogurt or a small chicken or tofu serving.${avgLine}`;
}

function weightAnswer(ctx) {
  const { targets, progress, profile, last7, nutrition7d } = ctx;
  const { fitnessGoal, goalLabel } = profile;
  const trend = progress ? trendText(progress.weightChange30d) : null;
  if (fitnessGoal === 'lose_weight') {
    const trendLine =
      progress?.weightKg !== null && progress?.weightKg !== undefined
        ? `Your latest logged weight is ${progress.weightKg} kg${trend ? `, ${trend} over the last ${progress.weightChangeDays} days` : ''}.`
        : 'No weight check-in is logged yet, so start with one in Progress.';
    return `${trendLine} For sustainable fat loss, aim for 0.25–0.5 kg per week with your ${fmt(targets.calories)} kcal target, ${targets.protein} g protein, 2–4 strength sessions and daily steps.${last7.sessions ? ` You have ${last7.sessions} session${last7.sessions === 1 ? '' : 's'} logged in the last 7 days.` : ''} Judge progress from weekly averages, not one weigh-in.`;
  }
  if (fitnessGoal === 'build_muscle') {
    const trendLine =
      progress?.weightKg !== null && progress?.weightKg !== undefined
        ? `Your latest logged weight is ${progress.weightKg} kg${trend ? `, ${trend} over the last ${progress.weightChangeDays} days` : ''}.`
        : 'No weight check-in is logged yet — record one in Progress to track your trend.';
    return `${trendLine} For muscle gain, aim for a small surplus with your ${fmt(targets.calories)} kcal target, ${targets.protein} g protein, 3–4 progressive strength sessions and 7–9 hours of sleep. A gain of about 0.25–0.5% of body weight per month is plenty; faster gains are mostly fat.`;
  }
  const trendLine =
    progress?.weightKg !== null && progress?.weightKg !== undefined
      ? `Your latest weight is ${progress.weightKg} kg${trend ? `, ${trend} over the last ${progress.weightChangeDays} days` : ''}.`
      : 'No weight check-in is logged yet.';
  return `${trendLine} Your daily target is ${fmt(targets.calories)} kcal with ${targets.protein} g protein for your ${goalLabel} goal. Weigh yourself 2–3 times a week under similar conditions and compare weekly averages rather than single days.${nutrition7d.loggedDays ? ` You averaged ${fmt(nutrition7d.avgCalories)} kcal across ${nutrition7d.loggedDays} logged day${nutrition7d.loggedDays === 1 ? '' : 's'} this week.` : ''}`;
}

function recoveryAnswer(ctx, text) {
  const { last7, week } = ctx;
  const sessionLine = `You have logged ${last7.sessions} session${last7.sessions === 1 ? '' : 's'} in the last 7 days (${week.sessions} this calendar week).`;
  if (/\b(sore|soreness|doms|aching|muscle pain|stiff)\b/i.test(text)) {
    return `Delayed soreness 12–72 hours after a new or hard session is normal. ${sessionLine} Prioritise 7–9 hours of sleep, protein, hydration and easy movement; avoid max-effort work on very sore muscles. Sharp, localised or joint pain is different — stop and get it assessed if it persists.`;
  }
  if (/\b(stress|anxiety|overwhelm|burnout|motivation|mood|sad)\b/i.test(text)) {
    return `When stress is high, keep the basics small and repeatable: ${sessionLine} Protect 7–9 hours of sleep, take a 10–20 minute walk or an easy session instead of forcing a hard workout, and limit late caffeine and alcohol. If low mood or anxiety lasts more than a couple of weeks or affects daily life, talk to a doctor or counsellor.`;
  }
  return `Most adults do best with 7–9 hours of sleep and at least one easier day each week. ${sessionLine} Keep rest days active with walking or mobility, eat enough protein and take a deload week if performance, sleep or motivation have dipped for more than a week. Recovery is when adaptation happens.`;
}

function plateauAnswer(ctx) {
  const { targets, today, last7, nutrition7d, streak, profile } = ctx;
  const intakeLine = nutrition7d.loggedDays
    ? `Your 7-day average is ${fmt(nutrition7d.avgCalories)} kcal against a ${fmt(targets.calories)} kcal target, logged on ${nutrition7d.loggedDays} day${nutrition7d.loggedDays === 1 ? '' : 's'}.`
    : `No meals are logged across the last 7 days, so start by logging consistently against your ${fmt(targets.calories)} kcal target.`;
  return `Plateaus usually come from adherence drift or under-recovery. ${sessionLineFor(last7, streak)} ${intakeLine} Log accurately for two weeks, keep protein near ${targets.protein} g, and if fat loss has stalled for 3–4 weeks trim about 100–200 kcal or add 1,000–2,000 daily steps. If strength is stuck, check sleep and consider a deload week.`;
}

function sessionLineFor(last7, streak) {
  return `In the last 7 days you have ${last7.sessions} session${last7.sessions === 1 ? '' : 's'} and a ${streak}-day streak.`;
}

function goalsAnswer(ctx, text) {
  const { goals, streak, week } = ctx;
  if (!goals.length) {
    return 'No active goals yet. Set 1–3 specific goals on the Goals page — for example 3 sessions per week or a target lift — and I can help you build the weekly actions around them.';
  }
  const words = text.split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
  const matchedGoal = goals.find((g) =>
    String(g.title || '')
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 3)
      .some((w) => words.includes(w))
  );
  const focus = matchedGoal || goals.find((g) => g.progressPct < 100) || goals[0];
  const remaining = Math.abs(Number((focus.targetValue - focus.currentValue).toFixed(1)));
  const due = focus.deadline ? ` before ${focus.deadline}` : '';
  const goalLine = `For "${focus.title}" you're at ${focus.currentValue}/${focus.targetValue}${focus.unit ? ` ${focus.unit}` : ''} (${focus.progressPct}%), with ${remaining}${focus.unit ? ` ${focus.unit}` : ''} to go${due}.`;

  if (/\b(next step|what should i do|how do i (get|reach|hit|achieve)|get back|stuck|struggling|behind|motivat|lazy|missed|miss|slip|off track|toward|towards|improve)\b/i.test(text) || matchedGoal) {
    if (focus.progressPct >= 100) {
      return `${goalLine} That target is already reached — mark it complete or set a new stretch goal in Goals, and keep the habits that got you there.`;
    }
    return `${goalLine} You have a ${streak}-day streak and ${week.sessions} session${week.sessions === 1 ? '' : 's'} this week. Next step: schedule one action this week that directly trains this goal, log the result, and aim for a small, measurable improvement — one extra rep, a little more load, or one more consistent session.`;
  }
  const list = goals
    .slice(0, 3)
    .map((g) => `"${g.title}" at ${g.currentValue}/${g.targetValue}${g.unit ? ` ${g.unit}` : ''} (${g.progressPct}%)`)
    .join('; ');
  return `You have ${goals.length} active goal${goals.length === 1 ? '' : 's'}: ${list}. Choose the one with the nearest deadline or lowest progress and schedule its next specific action this week; I can help you plan it.`;
}

function workoutAnswer(ctx) {
  const { profile, week, last7, last28, streak, categoryMix } = ctx;
  const { fitnessGoal, goalLabel } = profile;
  const plans = {
    lose_weight: '3 full-body strength sessions plus 2 brisk cardio or step sessions (aim for 150 minutes of moderate activity per week)',
    build_muscle: '3–4 resistance sessions with 6–12 reps per set, 1–2 reps in reserve, and each muscle group trained twice a week',
    improve_endurance: '3–4 easy zone-2 cardio sessions of 30–45 minutes plus one short interval session, keeping about 80% of training easy',
    stay_active: '3 full-body strength sessions, 2 easy cardio or mobility sessions and daily walks',
    general_fitness: '3 full-body strength sessions and 2 cardio or mobility sessions, 30–45 minutes each',
  };
  const plan = plans[fitnessGoal] || plans.general_fitness;
  const topCategory = categoryMix[0]?.category || null;
  let gap = '';
  if (fitnessGoal === 'build_muscle' && topCategory && topCategory !== 'strength' && last28.sessions > 0) {
    gap = ' Your recent 28-day mix leans toward ' + topCategory + ', so add two full-body strength days.';
  } else if (fitnessGoal === 'improve_endurance' && topCategory === 'strength' && last28.sessions > 0) {
    gap = ' Your recent 28-day mix leans toward strength, so add 2–3 easy cardio sessions.';
  } else if (last28.sessions === 0) {
    gap = ' No workouts are logged in the last 28 days, so start with 2 easier sessions this week.';
  }
  const statusLine = week.sessions > 0
    ? `You have ${week.sessions} session${week.sessions === 1 ? '' : 's'} logged this calendar week (${last7.minutes} minutes in the last 7 days) and a ${streak}-day streak.`
    : `No sessions are logged yet this calendar week; your last 7 days show ${last7.sessions} session${last7.sessions === 1 ? '' : 's'} and a ${streak}-day streak.`;
  return `For your ${goalLabel} goal, target ${plan}. ${statusLine}${gap} Keep most sets at 1–2 reps in reserve and add a rep or a little weight when you hit the top of your range. This is general guidance, not medical advice.`;
}

function cardioAnswer(ctx) {
  const { profile, last7, streak, last28 } = ctx;
  const endurance = profile.fitnessGoal === 'improve_endurance';
  const base = endurance
    ? 'build three to four easy conversational sessions (30–45 minutes) plus one short interval session each week, keeping about 80% of training easy'
    : 'aim for about 150 minutes of moderate cardio per week — brisk walking, easy cycling, swimming or jogging — plus two strength sessions';
  return `To improve cardio and support your ${profile.goalLabel} goal, ${base}. In the last 7 days you have logged ${last7.sessions} session${last7.sessions === 1 ? '' : 's'} (${last7.minutes} minutes) and your streak is ${streak} day${streak === 1 ? '' : 's'}${last28.sessions ? '' : '; no sessions are logged in the last 28 days yet'}. Increase weekly volume gradually — by no more than about 10% — and keep most sessions at a pace where you can talk in short sentences.`;
}

function motivationAnswer(ctx) {
  const { profile, streak, week, last7 } = ctx;
  if (streak > 0) {
    return `${profile.firstName}, you're on a ${streak}-day streak with ${week.sessions} session${week.sessions === 1 ? '' : 's'} logged this week. Consistency beats intensity: schedule your next session for a specific time, decide on a 15-minute minimum version for low-motivation days, and don't miss twice in a row. One short walk or session still counts.`;
  }
  return `You don't have an active streak right now, but your last 7 days show ${last7.sessions} session${last7.sessions === 1 ? '' : 's'}. Start small and specific: put a 20-minute session or walk in your calendar today, lay out your kit, and aim to log something today. Don't miss twice in a row — momentum will follow.`;
}

function generalAnswer(ctx) {
  const { profile, today, targets, week, streak } = ctx;
  return `Here's where you stand, ${profile.firstName}: ${streak}-day streak, ${week.sessions} session${week.sessions === 1 ? '' : 's'} logged this week, and ${fmt(today.nutrition.calories)} of ${fmt(targets.calories)} kcal plus ${today.nutrition.protein} of ${targets.protein} g protein today. I can help you plan a workout, close a nutrition or hydration gap, review recovery or check progress against your ${profile.goalLabel} goal — which would you like to focus on?`;
}

/**
 * Produce a short, personalised answer using rules only.
 * @param {{ message: string, context: object }} input
 */
function answerWithRules({ message, context }) {
  const text = String(message || '').trim();
  const lower = text.toLowerCase();

  // Safety always comes first.
  if (ACUTE_RED_FLAGS.test(text)) return ACUTE_REPLY;
  if (MEDICAL_FLAGS.test(text)) {
    if (isAppQuestion(text) && !/\b(pregnan|diabet|medication|eating disorder|anorexia|bulimia|blood pressure|heart|surgery|depress|anxiety)\b/i.test(text)) {
      return appHelpAnswer(lower, context);
    }
    return medicalReply();
  }
  if (INJURY_FLAGS.test(text) && !/\b(sore|soreness|doms)\b/i.test(text)) {
    // "pain" / "hurt" in an app or training-plan question is uncommon; keep safety first.
    return injuryReply();
  }
  if (/\b(how much protein|protein (intake|target|goal|need)|hit my (remaining )?(protein|macro)|protein today|enough protein|protein sources?|best protein)\b/i.test(text) || (/\bprotein\b/i.test(text) && !isAppQuestion(text))) {
    return proteinAnswer(context);
  }
  if (/\b(water|hydrat\w*|drink\w*|thirsty|litres?|liters?|fluid)\b/i.test(text) && !isAppQuestion(text)) {
    return hydrationAnswer(context);
  }
  if (/\b(sore|soreness|doms|recovery|recover|sleep|rest day|tired|fatigue|deload|stress|burnout|stiff)\b/i.test(text) && !isAppQuestion(text)) {
    return recoveryAnswer(context, text);
  }
  if (isAppQuestion(text)) {
    return appHelpAnswer(lower, context);
  }
  if (
    /\b(goal|goals|deadline|milestone)\b/i.test(text) &&
    !/\b(train|training|workout|exercise|lift|run|running|cardio|protein|nutrition|calorie|calories|eat|eating)\b/i.test(text)
  ) {
    return goalsAnswer(context, lower);
  }
  if (/\b(plateau|stuck|not (losing|gaining|progressing)|stalled|no progress|stopped progressing)\b/i.test(text)) {
    return plateauAnswer(context);
  }
  if (/\b(lose (weight|fat)|weight loss|gain (weight|muscle)|bulk|cutting|body ?fat|weigh|weight|scale|bmi|kg|lbs?|pounds?)\b/i.test(text)) {
    return weightAnswer(context);
  }
  if (/\b(cardio|run|running|jog|5k|10k|marathon|endurance|cycling|swim|swimming|steps|walking|hiit|interval)\b/i.test(text)) {
    return cardioAnswer(context);
  }
  if (/\b(eat|eating|food|meal|meals|snack|breakfast|lunch|dinner|diet|calorie|calories|kcal|macro|macros|carb|carbs|fat|fats|fibre|fiber|sugar|alcohol|fasting|fast|surplus|deficit|supplement|creatine|whey|caffeine|vitamin)\b/i.test(text)) {
    return foodAnswer(context, text);
  }
  if (/\b(workout|workouts|train|training|exercise|exercises|routine|split|plan|gym|strength|stronger|lift|lifting|muscle|muscles|hypertrophy|bench|squat|deadlift|pull[- ]?up|press|sets|reps|beginner|start working out)\b/i.test(text)) {
    return workoutAnswer(context);
  }
  if (/\b(motivat\w*|lazy|skip|skipped|missed|miss|consistent|consistency|discipline|habit|streak|keep going|give up)\b/i.test(text)) {
    return motivationAnswer(context);
  }
  if (/^(hi|hello|hey|good (morning|afternoon|evening)|yo|hiya)\b/i.test(lower)) {
    return greetingAnswer(context);
  }
  return generalAnswer(context);
}

module.exports = { answerWithRules, ACUTE_REPLY, injuryReply, medicalReply };
