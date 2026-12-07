import { createContext, useContext, useEffect, useReducer, useState } from 'react';
import { reducer, restoreWorkspace } from '../domain/workspace.js';

const StateContext = createContext(null);
const DispatchContext = createContext(null);
const CatalogContext = createContext(null);
const storageKey = 'quizalem.assignment1.v1';

export function WorkspaceProvider({ api, children }) {
  const [state, dispatch] = useReducer(reducer, undefined,
    () => restoreWorkspace(() => localStorage.getItem(storageKey)),
  );
  const [request, setRequest] = useState(0);
  const [catalog, setCatalog] = useState({ status: 'loading' });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Keep the session usable when browser storage is unavailable.
    }
  }, [state]);

  useEffect(() => {
    if (!state.signedIn) return;
    const controller = new AbortController();
    setCatalog({ status: 'loading' });

    api.list(controller.signal).then(
      items => {
        if (!controller.signal.aborted) setCatalog({ status: 'success', items });
      },
      error => {
        if (!controller.signal.aborted) setCatalog({ status: 'error', message: error.message });
      },
    );

    return () => controller.abort();
  }, [api, request, state.signedIn]);

  function retry() {
    setCatalog({ status: 'loading' });
    setRequest(current => current + 1);
  }

  return (
    <DispatchContext.Provider value={dispatch}>
      <StateContext.Provider value={state}>
        <CatalogContext.Provider value={{ ...catalog, retry }}>
          {children}
        </CatalogContext.Provider>
      </StateContext.Provider>
    </DispatchContext.Provider>
  );
}

export const useWorkspace = () => useContext(StateContext);
export const useWorkspaceDispatch = () => useContext(DispatchContext);
export const useCatalog = () => useContext(CatalogContext);
