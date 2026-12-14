import test from 'node:test';
import assert from 'node:assert/strict';
import { reducer, initialState, restoreWorkspace, summarize } from '../src/domain/workspace.js';
import { createCatalogApi } from '../src/features/library/catalogApi.js';

test('saving the same material twice creates one plan item', () => {
  const save = { type: 'plan/add', id: 'testing' };
  const added = reducer(initialState, save);
  assert.equal(reducer(added, save), added);
  assert.deepEqual(added.plan, [...initialState.plan, { id: 'testing', status: 'planned' }]);
});

test('marking a plan item complete immediately changes the dashboard summary', () => {
  const before = { ...initialState, plan: [{ id: 'async', status: 'planned' }] };
  const after = reducer(before, { type: 'plan/status', id: 'async', status: 'completed' });
  assert.deepEqual(summarize(after.plan), { total: 1, completed: 1, active: 0, progress: 100 });
  assert.equal(before.plan[0].status, 'planned');
});

test('leaving the demo clears the session and retains the learning plan', () => {
  const signedIn = reducer(initialState, { type: 'session/start' });
  assert.equal(signedIn.signedIn, true);
  const signedOut = reducer(signedIn, { type: 'session/end' });
  assert.equal(signedOut.signedIn, false);
  assert.equal(signedOut.plan, initialState.plan);
});

test('mock API exposes one deliberate failure and recovers with a real HTTP response', async () => {
  let requests = 0;
  const body = [{ id: 'async', name: 'Async programming', category: 'Programming', description: 'Practice', difficulty: 'Beginner', minutes: 20 }];
  const api = createCatalogApi({
    failOnce: true,
    delay: 0,
    fetcher: async url => {
      requests++;
      return url.endsWith('?demo=error') ? new Response(null, { status: 503 }) : Response.json(body);
    },
  });
  await assert.rejects(api.list(), /503/);
  assert.deepEqual(await api.list(), body);
  assert.equal(requests, 2);
});

test('catalog service rejects unsuccessful HTTP statuses', async () => {
  const api = createCatalogApi({ delay: 0, fetcher: async () => new Response(null, { status: 404 }) });
  await assert.rejects(api.list(), /404/);
});

test('malformed stored workspace falls back to the initial demo', () => {
  assert.equal(restoreWorkspace(() => '{"plan":[]}'), initialState);
  assert.deepEqual(restoreWorkspace(() => JSON.stringify({ ...initialState, signedIn: true })),
    { ...initialState, signedIn: true });
});

test('catalog service rejects incomplete records in a successful HTTP response', async () => {
  const api = createCatalogApi({ delay: 0, fetcher: async () => Response.json([{ id: 'async' }]) });
  await assert.rejects(api.list(), /invalid catalog/i);
});
