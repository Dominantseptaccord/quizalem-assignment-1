import { createContext, useContext, useEffect, useReducer, useRef, useState } from 'react';
import { reducer } from '../domain/workspace.js';
import { demoApi } from './demoApi.js';

const StateContext = createContext(null);
const DispatchContext = createContext(null);
const CatalogContext = createContext(null);
export function WorkspaceProvider({ api, session, onSessionExpired, children }) {
  const [state, dispatch] = useReducer(reducer, session);
  const writeQueue = useRef(Promise.resolve());
  const writes = useRef(null);
  const [writeError, setWriteError] = useState('');
  const [request, setRequest] = useState(0);
  const [catalog, setCatalog] = useState({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    writes.current = controller;
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setCatalog({ status: 'loading' });

    api.list(controller.signal).then(
      items => {
        if (!controller.signal.aborted) setCatalog({ status: 'success', items });
      },
      error => {
        if (controller.signal.aborted) return;
        if (error.status === 401) onSessionExpired();
        else setCatalog({ status: 'error', message: error.message });
      },
    );

    return () => controller.abort();
  }, [api, request, onSessionExpired]);

  function update(action) {
    const signal = writes.current.signal;
    const operation = writeQueue.current.then(async () => {
      if (signal.aborted) return false;
      setWriteError('');
      try {
        const workspace = await demoApi.updateWorkspace(action, signal);
        if (signal.aborted) return false;
        dispatch({ type: 'workspace/loaded', workspace });
        return true;
      } catch (failure) {
        if (signal.aborted) return false;
        if (failure.status === 401) onSessionExpired();
        else setWriteError(failure.message);
        return false;
      }
    });
    writeQueue.current = operation;
    return operation;
  }

  function retry() {
    setCatalog({ status: 'loading' });
    setRequest(current => current + 1);
  }

  return (
    <DispatchContext.Provider value={update}>
      <StateContext.Provider value={state}>
        <CatalogContext.Provider value={{ ...catalog, retry }}>
          {writeError && <p className="notice-error" role="alert">{writeError}</p>}
          {children}
        </CatalogContext.Provider>
      </StateContext.Provider>
    </DispatchContext.Provider>
  );
}

export const useWorkspace = () => useContext(StateContext);
export const useWorkspaceDispatch = () => useContext(DispatchContext);
export const useCatalog = () => useContext(CatalogContext);
