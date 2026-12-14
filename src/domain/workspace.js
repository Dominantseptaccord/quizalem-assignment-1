export const statuses = { planned: 'Planned', active: 'In progress', completed: 'Completed' };

export const initialState = {
  signedIn: false,
  profile: { name: 'Demo Learner', reminders: true },
  plan: [
    { id: 'mongo', status: 'completed' },
    { id: 'metrics', status: 'completed' },
    { id: 'async', status: 'active' },
    { id: 'filtering', status: 'planned' },
    { id: 'indexes', status: 'planned' },
  ],
};

export function restoreWorkspace(read) {
  try {
    const saved = JSON.parse(read());
    if (
      typeof saved?.signedIn === 'boolean' &&
      typeof saved.profile?.name === 'string' &&
      saved.profile.name.trim() &&
      typeof saved.profile.reminders === 'boolean' &&
      Array.isArray(saved.plan) &&
      saved.plan.every(item => typeof item?.id === 'string' && Object.hasOwn(statuses, item.status)) &&
      new Set(saved.plan.map(item => item.id)).size === saved.plan.length
    ) return saved;
  } catch {
    // Invalid or unavailable browser storage uses the seeded workspace.
  }
  return initialState;
}

export function reducer(state, action) {
  switch (action.type) {
    case 'workspace/loaded':
      return action.workspace;
    case 'session/start':
      return { ...state, signedIn: true };
    case 'session/end':
      return { ...state, signedIn: false };
    case 'profile/save':
      return { ...state, profile: action.profile };
    case 'plan/add':
      if (state.plan.some(item => item.id === action.id)) return state;
      return { ...state, plan: [...state.plan, { id: action.id, status: 'planned' }] };
    case 'plan/status':
      return {
        ...state,
        plan: state.plan.map(item => item.id === action.id ? { ...item, status: action.status } : item),
      };
    case 'plan/remove':
      return { ...state, plan: state.plan.filter(item => item.id !== action.id) };
    default:
      return state;
  }
}

export function summarize(plan) {
  const completed = plan.filter(item => item.status === 'completed').length;
  return {
    total: plan.length,
    completed,
    active: plan.filter(item => item.status === 'active').length,
    progress: plan.length ? Math.round(100 * completed / plan.length) : 0,
  };
}
