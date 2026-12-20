import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import { authApi } from '../api/fixflowApi';
import { tokenStorage, UNAUTHORIZED_EVENT } from '../api/client';

const AuthContext = createContext(null);

// status: 'checking' while a stored token is verified, then 'authenticated' or 'guest'
const initialState = {
  status: tokenStorage.get() ? 'checking' : 'guest',
  user: null,
  sessionExpired: false,
  signedOut: false, // true right after the user clicked "Sign out"
};

function authReducer(state, action) {
  switch (action.type) {
    case 'LOGIN_SUCCESS':
    case 'RESTORE_SUCCESS':
      return { status: 'authenticated', user: action.user, sessionExpired: false, signedOut: false };
    case 'RESTORE_FAILED':
      return { status: 'guest', user: null, sessionExpired: false, signedOut: false };
    case 'SESSION_EXPIRED':
      return { status: 'guest', user: null, sessionExpired: true, signedOut: false };
    case 'LOGOUT':
      return { status: 'guest', user: null, sessionExpired: false, signedOut: true };
    case 'CLEAR_EXPIRED_NOTICE':
      return { ...state, sessionExpired: false };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // On first load, turn a saved token back into a signed-in user.
  useEffect(() => {
    if (state.status !== 'checking') return;
    let cancelled = false;
    authApi
      .me()
      .then((user) => {
        if (!cancelled) dispatch({ type: 'RESTORE_SUCCESS', user });
      })
      .catch(() => {
        tokenStorage.clear();
        if (!cancelled) dispatch({ type: 'RESTORE_FAILED' });
      });
    return () => {
      cancelled = true;
    };
    // Only runs for the initial check.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The axios client fires this event when the server rejects the token.
  useEffect(() => {
    const handleUnauthorized = () => dispatch({ type: 'SESSION_EXPIRED' });
    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
  }, []);

  const login = useCallback(async (email, password) => {
    const { accessToken, user } = await authApi.login(email.trim().toLowerCase(), password);
    tokenStorage.set(accessToken);
    dispatch({ type: 'LOGIN_SUCCESS', user });
    return user;
  }, []);

  const register = useCallback(
    async (fullName, email, password) => {
      await authApi.register(fullName.trim(), email.trim().toLowerCase(), password);
      // Registration returns the new account; sign in straight away.
      return login(email, password);
    },
    [login],
  );

  const logout = useCallback(() => {
    tokenStorage.clear();
    dispatch({ type: 'LOGOUT' });
  }, []);

  const clearExpiredNotice = useCallback(() => dispatch({ type: 'CLEAR_EXPIRED_NOTICE' }), []);

  const value = useMemo(
    () => ({
      user: state.user,
      status: state.status,
      isAuthenticated: state.status === 'authenticated',
      sessionExpired: state.sessionExpired,
      signedOut: state.signedOut,
      role: state.user?.role ?? null,
      login,
      register,
      logout,
      clearExpiredNotice,
    }),
    [state, login, register, logout, clearExpiredNotice],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
