'use strict';

const {
  app,
  request,
  auth,
  registerUser,
  uniqueEmail,
  uniqueUsername,
  DEFAULT_PASSWORD,
} = require('./helpers');
const { User, Otp } = require('../src/models');
const { renderOtpEmail } = require('../src/services/emailService');
const config = require('../src/config/env');

const wrongCodeFor = (code) => (code === '000000' ? '000001' : '000000');

describe('Authentication', () => {
  it('registers a new user, sends a 6-digit OTP and only signs in after verification', async () => {
    const email = uniqueEmail('ada');
    const username = uniqueUsername('ada');
    const payload = {
      name: 'Ada Lovelace',
      username,
      email,
      password: DEFAULT_PASSWORD,
      acceptTerms: true,
    };

    const register = await request(app).post('/api/auth/register').send(payload);
    expect(register.status).toBe(201);
    expect(register.body.success).toBe(true);
    expect(register.body.data.requiresVerification).toBe(true);
    expect(register.body.data.devCode).toMatch(/^\d{6}$/);
    expect(register.body.data.user).toBeUndefined();
    expect(register.body.data.token).toBeUndefined();
    expect((register.headers['set-cookie'] || []).some((c) => c.startsWith('token='))).toBe(false);

    // Password is hashed; email is stored but not yet verified; OTP is hashed.
    const stored = await User.findOne({ email }).select('+password');
    expect(stored.isVerified).toBe(false);
    expect(stored.password).not.toBe(DEFAULT_PASSWORD);
    expect(stored.password.startsWith('$2')).toBe(true);
    const otpDoc = await Otp.findOne({ email, purpose: 'verify_email' });
    expect(otpDoc).toBeTruthy();
    expect(otpDoc.codeHash).not.toContain(register.body.data.devCode);
    expect(otpDoc.codeHash).toMatch(/^[a-f0-9]{64}$/);

    // Correct password still cannot sign in before the email is verified.
    const earlyLogin = await request(app)
      .post('/api/auth/login')
      .send({ identifier: email, password: DEFAULT_PASSWORD });
    expect(earlyLogin.status).toBe(403);
    expect(earlyLogin.body.code).toBe('EMAIL_NOT_VERIFIED');
    expect(earlyLogin.body.data.requiresVerification).toBe(true);
    expect(earlyLogin.body.data.token).toBeUndefined();

    // Wrong code is rejected without verifying the account.
    const wrong = await request(app)
      .post('/api/auth/verify-email')
      .send({ email, code: wrongCodeFor(register.body.data.devCode) });
    expect(wrong.status).toBe(400);
    expect(wrong.body.code).toBe('OTP_INVALID');
    expect((await User.findOne({ email })).isVerified).toBe(false);

    // Correct code verifies the account, signs the member in and consumes the OTP.
    const verify = await request(app)
      .post('/api/auth/verify-email')
      .send({ email, code: register.body.data.devCode });
    expect(verify.status).toBe(200);
    expect(verify.body.data.user).toMatchObject({
      name: 'Ada Lovelace',
      email,
      username,
      isVerified: true,
    });
    expect(verify.body.data.user.password).toBeUndefined();
    expect(typeof verify.body.data.token).toBe('string');
    const cookies = verify.headers['set-cookie'] || [];
    expect(cookies.some((cookie) => cookie.startsWith('token=') && cookie.includes('HttpOnly'))).toBe(true);

    const me = await request(app).get('/api/auth/me').set(auth(verify.body.data.token));
    expect(me.status).toBe(200);
    expect(me.body.data.user.email).toBe(email);

    // The same code cannot verify again; the account is already verified.
    const replay = await request(app)
      .post('/api/auth/verify-email')
      .send({ email, code: register.body.data.devCode });
    expect(replay.status).toBe(409);
    expect(replay.body.code).toBe('EMAIL_ALREADY_VERIFIED');
    expect(await Otp.countDocuments({ email, purpose: 'verify_email' })).toBe(0);
  });

  it('locks an OTP after too many incorrect attempts', async () => {
    const { registerResponse, payload } = await registerUser({ autoVerify: false });
    const code = registerResponse.body.data.devCode;
    const wrong = wrongCodeFor(code);

    for (let attempt = 1; attempt <= 4; attempt += 1) {
      const response = await request(app).post('/api/auth/verify-email').send({ email: payload.email, code: wrong });
      expect(response.status).toBe(400);
      expect(response.body.message).toMatch(/attempt/i);
    }

    const fifth = await request(app).post('/api/auth/verify-email').send({ email: payload.email, code: wrong });
    expect(fifth.status).toBe(429);
    expect(fifth.body.code).toBe('OTP_LOCKED');

    // Even the correct code cannot be used once the OTP is locked.
    const correctAfterLock = await request(app)
      .post('/api/auth/verify-email')
      .send({ email: payload.email, code });
    expect(correctAfterLock.status).toBe(429);
    expect(correctAfterLock.body.code).toBe('OTP_LOCKED');
    expect((await User.findOne({ email: payload.email })).isVerified).toBe(false);
  });

  it('enforces the resend cooldown and replaces the old code after it elapses', async () => {
    const { registerResponse, payload } = await registerUser({ autoVerify: false });
    const firstCode = registerResponse.body.data.devCode;

    const tooSoon = await request(app)
      .post('/api/auth/resend-otp')
      .send({ email: payload.email, purpose: 'verify_email' });
    expect(tooSoon.status).toBe(429);
    expect(tooSoon.body.code).toBe('OTP_COOLDOWN');
    expect(tooSoon.body.retryAfterSec).toBeGreaterThan(0);
    expect(tooSoon.headers['retry-after']).toBeDefined();

    // Simulate the cooldown having elapsed.
    await Otp.collection.updateMany(
      { email: payload.email },
      { $set: { createdAt: new Date(Date.now() - 61 * 1000) } }
    );

    const resent = await request(app)
      .post('/api/auth/resend-otp')
      .send({ email: payload.email, purpose: 'verify_email' });
    expect(resent.status).toBe(200);
    expect(resent.body.data.devCode).toMatch(/^\d{6}$/);
    expect(resent.body.data.maskedEmail).not.toBe(payload.email);
    expect(await Otp.countDocuments({ email: payload.email, purpose: 'verify_email' })).toBe(1);

    const newCode = resent.body.data.devCode;
    if (newCode !== firstCode) {
      const oldCode = await request(app)
        .post('/api/auth/verify-email')
        .send({ email: payload.email, code: firstCode });
      expect(oldCode.status).toBe(400);
    }

    const verified = await request(app)
      .post('/api/auth/verify-email')
      .send({ email: payload.email, code: newCode });
    expect(verified.status).toBe(200);
    expect(verified.body.data.user.isVerified).toBe(true);
  });

  it('resets a password with an emailed OTP, auto-signs in, and never reveals unknown emails', async () => {
    const email = uniqueEmail('reset');
    await registerUser({ email });
    const newPassword = 'NewStrongPass456';

    const unknownEmail = uniqueEmail('ghost');
    const unknown = await request(app).post('/api/auth/forgot-password').send({ email: unknownEmail });
    expect(unknown.status).toBe(200);
    expect(unknown.body.data.message).toMatch(/if an account exists/i);
    expect(unknown.body.data.devCode).toBeUndefined();

    const forgot = await request(app).post('/api/auth/forgot-password').send({ email });
    expect(forgot.status).toBe(200);
    expect(forgot.body.data.message).toBe(unknown.body.data.message);
    expect(forgot.body.data.devCode).toMatch(/^\d{6}$/);
    const resetCode = forgot.body.data.devCode;

    const wrong = await request(app)
      .post('/api/auth/reset-password')
      .send({ email, code: wrongCodeFor(resetCode), newPassword });
    expect(wrong.status).toBe(400);
    expect(wrong.body.code).toBe('OTP_INVALID');

    const weak = await request(app)
      .post('/api/auth/reset-password')
      .send({ email, code: resetCode, newPassword: 'short' });
    expect(weak.status).toBe(400);
    expect((weak.body.errors || []).some((e) => e.field === 'newPassword')).toBe(true);

    const reset = await request(app)
      .post('/api/auth/reset-password')
      .send({ email, code: resetCode, newPassword });
    expect(reset.status).toBe(200);
    expect(reset.body.data.user.email).toBe(email);
    expect(typeof reset.body.data.token).toBe('string');
    expect((reset.headers['set-cookie'] || []).some((c) => c.startsWith('token='))).toBe(true);

    const oldLogin = await request(app)
      .post('/api/auth/login')
      .send({ identifier: email, password: DEFAULT_PASSWORD });
    expect(oldLogin.status).toBe(401);

    const newLogin = await request(app)
      .post('/api/auth/login')
      .send({ identifier: email, password: newPassword });
    expect(newLogin.status).toBe(200);

    // The reset code cannot be replayed.
    const replay = await request(app)
      .post('/api/auth/reset-password')
      .send({ email, code: resetCode, newPassword: 'AnotherPass789' });
    expect(replay.status).toBe(400);
  });

  it('renders branded Team Rylen OTP emails without leaking markup or the sender address', () => {
    const verify = renderOtpEmail({
      name: 'Ada <script>alert(1)</script>',
      code: '428913',
      purpose: 'verify_email',
      ttlMinutes: 10,
    });
    expect(verify.subject).toMatch(/PulseFit verification code/i);
    expect(verify.html).toContain('TEAM');
    expect(verify.html).toContain('RYLEN');
    expect(verify.html).toContain('Team Rylen');
    expect(verify.html).toContain('background-image');
    expect(verify.html).toContain('428913');
    expect(verify.html).toContain('10 minutes');
    expect(verify.html).toContain('&lt;script&gt;');
    expect(verify.html).not.toContain('<script>');
    expect(verify.html).not.toMatch(/gmail\.com/i);
    const senderLocal = String(config.mail.fromEmail || '').split('@')[0];
    if (senderLocal) expect(verify.html).not.toContain(senderLocal);
    expect(verify.text).toContain('428913');
    expect(verify.text).toContain('Team Rylen');

    const reset = renderOtpEmail({ name: 'Rylen', code: '000042', purpose: 'reset_password', ttlMinutes: 10 });
    expect(reset.subject).toMatch(/password reset code/i);
    expect(reset.html).toContain('Reset your password');
    expect(reset.html).toContain('000042');
  });

  it('rejects a duplicate email with 409', async () => {
    const first = await registerUser();
    const second = await registerUser({ email: first.payload.email });

    expect(second.response.status).toBe(409);
    expect(second.response.body.success).toBe(false);
    expect(second.response.body.errors?.[0]?.field).toBe('email');
  });

  it('rejects invalid registration payloads with field errors', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'A',
      username: 'no spaces allowed',
      email: 'not-an-email',
      password: 'short',
      acceptTerms: false,
    });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    const fields = (response.body.errors || []).map((error) => error.field);
    expect(fields).toEqual(expect.arrayContaining(['name', 'username', 'email', 'password', 'acceptTerms']));
  });

  it('logs in with email and username and returns the current user', async () => {
    const { payload } = await registerUser();

    const byEmail = await request(app)
      .post('/api/auth/login')
      .send({ identifier: payload.email, password: DEFAULT_PASSWORD });
    expect(byEmail.status).toBe(200);
    expect(byEmail.body.data.user.email).toBe(payload.email);

    const byUsername = await request(app)
      .post('/api/auth/login')
      .send({ identifier: payload.username, password: DEFAULT_PASSWORD });
    expect(byUsername.status).toBe(200);

    const me = await request(app).get('/api/auth/me').set(auth(byUsername.body.data.token));
    expect(me.status).toBe(200);
    expect(me.body.data.user.username).toBe(payload.username);
  });

  it('rejects incorrect credentials without leaking which field was wrong', async () => {
    const { payload } = await registerUser();

    const wrongPassword = await request(app)
      .post('/api/auth/login')
      .send({ identifier: payload.email, password: 'WrongPass999' });
    expect(wrongPassword.status).toBe(401);
    expect(wrongPassword.body.message).toMatch(/incorrect/i);

    const unknownUser = await request(app)
      .post('/api/auth/login')
      .send({ identifier: uniqueEmail('ghost'), password: DEFAULT_PASSWORD });
    expect(unknownUser.status).toBe(401);
    expect(unknownUser.body.message).toBe(wrongPassword.body.message);
  });

  it('requires a token for protected routes', async () => {
    const noToken = await request(app).get('/api/auth/me');
    expect(noToken.status).toBe(401);

    const badToken = await request(app).get('/api/auth/me').set(auth('not-a-real-token'));
    expect(badToken.status).toBe(401);
    expect(badToken.body.message).toMatch(/session|token/i);
  });

  it('changes the password and invalidates the old one', async () => {
    const { token, payload } = await registerUser();
    const newPassword = 'BrandNewPass456';

    const change = await request(app)
      .put('/api/auth/password')
      .set(auth(token))
      .send({ currentPassword: DEFAULT_PASSWORD, newPassword });
    expect(change.status).toBe(200);

    const oldLogin = await request(app)
      .post('/api/auth/login')
      .send({ identifier: payload.email, password: DEFAULT_PASSWORD });
    expect(oldLogin.status).toBe(401);

    const newLogin = await request(app)
      .post('/api/auth/login')
      .send({ identifier: payload.email, password: newPassword });
    expect(newLogin.status).toBe(200);
  });

  it('rejects a password change with the wrong current password', async () => {
    const { token } = await registerUser();

    const response = await request(app)
      .put('/api/auth/password')
      .set(auth(token))
      .send({ currentPassword: 'WrongCurrent1', newPassword: 'AnotherPass789' });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/current password/i);
  });

  it('rejects usernames that are already taken', async () => {
    const first = await registerUser();
    const second = await registerUser({ username: first.payload.username });

    expect(second.response.status).toBe(409);
    expect(second.response.body.errors?.[0]?.field).toBe('username');
  });
});
