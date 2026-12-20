import { useCallback, useEffect, useReducer, useRef } from 'react';

function reducer(state, action) {
  switch (action.type) {
    case 'start':
      return { ...state, loading: true, error: null };
    case 'success':
      return { data: action.data, loading: false, error: null };
    case 'error':
      return { ...state, loading: false, error: action.error };
    default:
      return state;
  }
}

/**
 * Runs an API call when its dependencies change and tracks loading / error / data.
 * Stale responses (from an older set of dependencies) are ignored.
 *
 *   const { data, loading, error, reload } = useApi(() => requestsApi.get(id), [id]);
 */
export function useApi(fetcher, deps = [], { enabled = true } = {}) {
  const [state, dispatch] = useReducer(reducer, { data: null, loading: enabled, error: null });
  const callId = useRef(0);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const run = useCallback(async () => {
    const id = ++callId.current;
    dispatch({ type: 'start' });
    try {
      const data = await fetcherRef.current();
      if (id === callId.current) dispatch({ type: 'success', data });
      return data;
    } catch (error) {
      if (id === callId.current) dispatch({ type: 'error', error });
      return undefined;
    }
  }, []);

  useEffect(() => {
    if (enabled) run();
    // The caller controls when to refetch through `deps`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, run, ...deps]);

  return { ...state, reload: run };
}
