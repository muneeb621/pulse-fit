const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = process.env.PULSEFIT_BASE || 'http://localhost:5173';
const OUT = path.join(__dirname, 'shots');
fs.mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function shot(page, name) {
  await page.evaluate(() => {
    const s = document.createElement('style');
    s.textContent = '[data-rht-toaster]{display:none!important} ::-webkit-scrollbar{display:none!important} html{scrollbar-width:none!important}';
    document.head.appendChild(s);
  }).catch(() => {});
  await sleep(500);
  await page.screenshot({ path: path.join(OUT, `${name}.png`), type: 'png' });
  console.log('shot', name);
}

async function login(page, identifier, password) {
  const res = await page.evaluate(async (id, pw) => {
    const r = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ identifier: id, password: pw }),
    });
    const j = await r.json();
    return { ok: r.ok, status: r.status, user: j?.data?.user?.name, role: j?.data?.user?.role };
  }, identifier, password);
  console.log('login', identifier, res);
  if (!res.ok) throw new Error('login failed for ' + identifier);
}

async function go(page, route, wait = 1900) {
  await page.goto(BASE + route, { waitUntil: 'networkidle0', timeout: 60000 });
  await sleep(wait);
}

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-color-profile=srgb', '--hide-scrollbars'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 2 });

  // Landing + auth screens (logged out)
  await go(page, '/', 2600);
  await shot(page, '01-landing');
  await go(page, '/login', 1600);
  await shot(page, '02-login');
  await go(page, '/register', 1600);
  await shot(page, '03-register');

  // Member experience
  await go(page, '/login', 900);
  await login(page, 'demo@pulsefit.app', 'Demo@1234');
  await go(page, '/dashboard', 3200);
  await shot(page, '04-dashboard');
  await go(page, '/workouts', 2600);
  await shot(page, '05-workouts');
  await go(page, '/nutrition', 2600);
  await shot(page, '06-nutrition');
  await go(page, '/progress', 2600);
  await shot(page, '07-progress');
  await go(page, '/analytics', 3000);
  await shot(page, '08-analytics');
  await go(page, '/goals', 2300);
  await shot(page, '09-goals');
  await go(page, '/community', 2600);
  await shot(page, '10-community');
  await go(page, '/reports', 2300);
  await shot(page, '11-reports');
  await go(page, '/notifications', 2000);
  await shot(page, '12-notifications');

  // AI Coach with a completed answer and source chips
  await go(page, '/coach', 2600);
  try {
    await page.waitForSelector('button.chip', { timeout: 12000 });
    await page.click('button.chip');
    await page.waitForFunction(
      () => {
        const log = document.querySelector('[role="log"]');
        if (!log) return false;
        const bubbles = log.querySelectorAll('.rounded-2xl');
        return bubbles.length >= 3 && !document.querySelector('[aria-label="PulseFit Coach is typing"]');
      },
      { timeout: 45000 }
    );
    await sleep(900);
  } catch (err) {
    console.log('coach capture note:', err.message);
  }
  await shot(page, '16-ai-coach');

  // Mobile member view
  const mobile = await browser.newPage();
  await mobile.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await go(mobile, '/login', 700);
  await login(mobile, 'demo@pulsefit.app', 'Demo@1234');
  await go(mobile, '/dashboard', 3000);
  await shot(mobile, '13-mobile-dashboard');
  await go(mobile, '/nutrition', 2200);
  await shot(mobile, '14-mobile-nutrition');
  await mobile.close();

  // Admin experience
  await login(page, 'admin@pulsefit.app', 'Admin@1234');
  await go(page, '/admin', 3000);
  await shot(page, '15-admin');
  await go(page, '/admin/feedback', 2600);
  await shot(page, '16-admin-feedback');

  await browser.close();
  console.log('done');
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
