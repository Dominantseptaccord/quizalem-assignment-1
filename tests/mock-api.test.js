import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createMockApi } from '../server/mockApi.js';

test('demo roles have distinct permissions and writes survive a server restart', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'quizalem-test-'));
  const path = join(directory, 'db.json');
  t.after(() => rm(directory, { recursive: true, force: true }));

  async function start(databasePath = path) {
    const server = createServer(createMockApi(databasePath));
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    return {
      base: `http://127.0.0.1:${server.address().port}/api`,
      stop: () => new Promise(resolve => server.close(resolve)),
    };
  }

  async function request(base, route, { method = 'GET', cookie, body } = {}) {
    return fetch(base + route, {
      method,
      headers: { ...(cookie && { Cookie: cookie }), ...(body && { 'Content-Type': 'application/json' }) },
      body: body && JSON.stringify(body),
    });
  }

  async function login(base, role, password = 'quizalem-demo') {
    const response = await request(base, '/session', { method: 'POST', body: { username: role, password } });
    assert.equal(response.status, 200);
    assert.equal((await response.json()).role, role);
    return response.headers.get('set-cookie').split(';')[0];
  }

  let server = await start();
  t.after(() => server.stop());
  assert.equal((await request(server.base, '/catalog')).status, 401);
  assert.equal((await request(server.base, '/session', { method: 'POST', body: { username: 'admin', password: 'wrong' } })).status, 401);
  const student = await login(server.base, 'student');
  const admin = await login(server.base, 'admin');
  const material = { name: 'Demo material', category: 'Programming', difficulty: 'Beginner', minutes: 12, description: 'A test fixture.' };
  assert.equal((await request(server.base, '/catalog?demo=error', { cookie: student })).status, 503);
  assert.equal((await request(server.base, '/catalog', { method: 'POST', cookie: student, body: material })).status, 403);
  assert.equal((await request(server.base, '/workspace', { method: 'POST', cookie: admin, body: { type: 'plan/add', id: 'testing' } })).status, 403);

  const created = await request(server.base, '/catalog', { method: 'POST', cookie: admin, body: material });
  assert.equal(created.status, 201);
  const { id } = await created.json();
  const saved = await request(server.base, '/workspace', { method: 'POST', cookie: student, body: { type: 'plan/add', id } });
  assert.ok((await saved.json()).plan.some(entry => entry.id === id));
  await server.stop();

  server = await start();
  const restored = await login(server.base, 'student');
  assert.ok((await (await request(server.base, '/session', { cookie: restored })).json()).plan.some(entry => entry.id === id));
  assert.ok((await (await request(server.base, '/catalog', { cookie: restored })).json()).some(entry => entry.id === id));

  const fresh = await start(join(directory, 'fresh.json'));
  t.after(() => fresh.stop());
  const freshStudent = await login(fresh.base, 'student');
  assert.equal((await (await request(fresh.base, '/catalog', { cookie: freshStudent })).json()).length, 9);
});
