import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const API = 'http://127.0.0.1:3901/api';
const admin = { email: 'yonetici@ornek.test', password: 'cok-gizli-sifre' };
let server;
let cookie;

const call = (path, { method = 'GET', body, auth } = {}) =>
  fetch(API + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(auth ? { cookie } : {}) },
    body: body && JSON.stringify(body),
  });

before(async () => {
  server = spawn(process.execPath, [fileURLToPath(new URL('./server.js', import.meta.url))], {
    env: {
      ...process.env,
      PORT: '3901',
      DB_PATH: join(mkdtempSync(join(tmpdir(), 'dydh-')), 'test.sqlite'),
      ADMIN_EMAIL: admin.email,
      ADMIN_PASSWORD: admin.password,
    },
  });
  for (let i = 0; i < 50; i += 1) {
    try {
      const res = await call('/volunteers/login', { method: 'POST', body: admin });
      if (res.ok) {
        cookie = res.headers.get('set-cookie').split(';')[0];
        return;
      }
    } catch { /* sunucu henüz açılmadı */ }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('Sunucu başlamadı');
});

after(() => server.kill());

const talep = { name: 'Fatma Hanım', type: 'Sağlık Desteği', priority: 'Yüksek', phone: '05550000001' };

test('giriş yapmadan kişisel bilgiler okunamaz', async () => {
  for (const path of ['/requests', '/volunteers', '/feedbacks', '/admin/stats', '/admin/all-volunteers']) {
    assert.equal((await call(path)).status, 401, path);
  }
});

test('giriş yapmadan kayıt değiştirilemez', async () => {
  assert.equal((await call('/requests/1', { method: 'DELETE' })).status, 401);
  assert.equal((await call('/requests/1', { method: 'PUT', body: { status: 'accepted' } })).status, 401);
  assert.equal((await call('/announcements', { method: 'POST', body: { title: 'a', message: 'b' } })).status, 401);
});

test('herkes talep açabilir, eksik talep kabul edilmez', async () => {
  assert.equal((await call('/requests', { method: 'POST', body: talep })).status, 200);
  assert.equal((await call('/requests', { method: 'POST', body: { name: 'Eksik' } })).status, 400);
});

test('talebi kabul eden gönüllü atanır', async () => {
  const [request] = await (await call('/requests', { auth: true })).json();
  assert.equal(request.time, 'Az önce');
  assert.equal((await call(`/requests/${request.id}`, { method: 'PUT', auth: true, body: { status: 'accepted' } })).status, 200);
  assert.equal((await call(`/requests/${request.id}`, { method: 'PUT', auth: true, body: { status: 'uydurma' } })).status, 400);
  const [updated] = await (await call('/requests', { auth: true })).json();
  assert.equal(updated.status, 'accepted');
  assert.equal(updated.assignedTo, 1);
});

test('onaylanmamış gönüllü giriş yapamaz', async () => {
  const aday = { name: 'Aday', email: 'aday@ornek.test', password: 'sekiz-karakter', phone: '05550000002' };
  assert.equal((await call('/volunteers', { method: 'POST', body: { ...aday, password: 'kisa' } })).status, 400);
  assert.equal((await call('/volunteers', { method: 'POST', body: aday })).status, 200);
  assert.equal((await call('/volunteers/login', { method: 'POST', body: aday })).status, 403);
});
