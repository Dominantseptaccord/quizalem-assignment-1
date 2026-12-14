import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { initialState, reducer, statuses } from '../src/domain/workspace.js';

const seed = JSON.parse(readFileSync(new URL('../public/data/catalog.json', import.meta.url), 'utf8'));
const demoPassword = 'quizalem-demo';
const cookieName = 'quizalem_session';
const timeout = 8 * 60 * 60;
const accounts = {
  student: { role: 'student', profile: initialState.profile, plan: initialState.plan },
  admin: { role: 'admin', profile: { name: 'Demo Admin', reminders: false }, plan: [] },
};

function reply(response, status, data, cookie) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...(cookie && { 'Set-Cookie': cookie }),
  });
  response.end(JSON.stringify(data));
}

function sessionCookie(token, age = timeout) {
  return `${cookieName}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}`;
}

async function readBody(request) {
  if (!request.headers['content-type']?.startsWith('application/json')) {
    throw Object.assign(new Error('Send a JSON request.'), { status: 415 });
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 16384) throw Object.assign(new Error('Request is too large.'), { status: 413 });
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw Object.assign(new Error('Invalid JSON.'), { status: 400 });
  }
}

function normalizedMaterial(body) {
  const name = body?.name?.trim?.();
  const description = body?.description?.trim?.();
  const { category, difficulty, minutes } = body ?? {};
  if (
    !name || name.length > 80 || !description || description.length > 300 ||
    !seed.some(item => item.category === category) ||
    !['Beginner', 'Intermediate'].includes(difficulty) ||
    !Number.isInteger(minutes) || minutes < 1 || minutes > 180
  ) return null;
  return { id: randomUUID(), name, category, difficulty, description, minutes };
}

function workspaceAction(body, catalog) {
  const { type, id, status, profile } = body ?? {};
  if (type === 'profile/save') {
    const name = profile?.name?.trim?.();
    if (name && name.length <= 40 && typeof profile.reminders === 'boolean') {
      return { type, profile: { name, reminders: profile.reminders } };
    }
  }
  if (catalog.some(item => item.id === id)) {
    if (type === 'plan/add' || type === 'plan/remove') return { type, id };
    if (type === 'plan/status' && Object.hasOwn(statuses, status)) return { type, id, status };
  }
  return null;
}

export function createMockApi(path) {
  const sessions = new Map();

  function readDatabase() {
    try {
      return JSON.parse(readFileSync(path, 'utf8'));
    } catch (error) {
      if (error.code === 'ENOENT') return { catalog: [...seed], workspaces: {} };
      throw error;
    }
  }

  function writeDatabase(database) {
    mkdirSync(dirname(path), { recursive: true });
    const next = `${path}.${randomUUID()}.tmp`;
    writeFileSync(next, JSON.stringify(database, null, 2) + '\n');
    renameSync(next, path);
  }

  function workspace(database, username) {
    return { ...accounts[username], ...database.workspaces[username], username, signedIn: true };
  }

  return async function mockApi(request, response, next) {
    const url = new URL(request.url, 'http://localhost');
    if (!url.pathname.startsWith('/api/')) return next?.();

    try {
      const token = request.headers.cookie?.split('; ').find(value => value.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1);
      const session = sessions.get(token);
      const sessionIsActive = () => session?.expires > Date.now() && sessions.get(token) === session;
      const username = sessionIsActive() ? session.username : undefined;
      if (session && !username) sessions.delete(token);

      if (url.pathname === '/api/session' && request.method === 'POST') {
        const body = await readBody(request);
        if (typeof body?.username !== 'string' || !Object.hasOwn(accounts, body.username) || body.password !== demoPassword) {
          return reply(response, 401, { message: 'Incorrect demo username or password.' });
        }
        const data = workspace(readDatabase(), body.username);
        sessions.delete(token);
        const id = randomUUID();
        sessions.set(id, { username: body.username, expires: Date.now() + timeout * 1000 });
        return reply(response, 200, data, sessionCookie(id));
      }

      if (url.pathname === '/api/session' && request.method === 'DELETE') {
        sessions.delete(token);
        return reply(response, 200, null, sessionCookie('', 0));
      }

      if (!username) return reply(response, 401, { message: 'Sign in to the demo first.' });
      const { role } = accounts[username];

      if (url.pathname === '/api/session' && request.method === 'GET') {
        return reply(response, 200, workspace(readDatabase(), username));
      }

      if (url.pathname === '/api/catalog' && request.method === 'GET') {
        await new Promise(resolve => setTimeout(resolve, 650));
        if (url.searchParams.get('demo') === 'error') {
          return reply(response, 503, { message: 'Demo service unavailable.' });
        }
        return reply(response, 200, readDatabase().catalog);
      }

      if (url.pathname === '/api/catalog' && request.method === 'POST') {
        if (role !== 'admin') return reply(response, 403, { message: 'Only the admin can publish materials.' });
        const item = normalizedMaterial(await readBody(request));
        if (!sessionIsActive()) return reply(response, 401, { message: 'Sign in to the demo first.' });
        if (!item) return reply(response, 400, { message: 'Check the material fields and duration.' });
        const database = readDatabase();
        database.catalog.push(item);
        writeDatabase(database);
        return reply(response, 201, item);
      }

      if (url.pathname === '/api/workspace' && request.method === 'POST') {
        if (role !== 'student') return reply(response, 403, { message: 'Only the student has a study plan.' });
        const body = await readBody(request);
        if (!sessionIsActive()) return reply(response, 401, { message: 'Sign in to the demo first.' });
        const database = readDatabase();
        const action = workspaceAction(body, database.catalog);
        if (!action) return reply(response, 400, { message: 'Invalid workspace action.' });
        const updated = reducer(workspace(database, username), action);
        database.workspaces[username] = { profile: updated.profile, plan: updated.plan };
        writeDatabase(database);
        return reply(response, 200, updated);
      }

      return reply(response, 404, { message: 'Demo endpoint not found.' });
    } catch (error) {
      if (!error.status) console.error(error);
      if (!response.headersSent && !response.destroyed) {
        reply(response, error.status ?? 500, { message: error.status ? error.message : 'The demo data could not be accessed.' });
      }
    }
  };
}
