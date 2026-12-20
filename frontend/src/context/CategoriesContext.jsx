import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import { categoriesApi } from '../api/fixflowApi';
import { useAuth } from './AuthContext';
import { ROLES } from '../utils/constants';

const CategoriesContext = createContext(null);

const initialState = { items: [], loading: false, error: null, loaded: false };

function categoriesReducer(state, action) {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, loading: true, error: null };
    case 'FETCH_SUCCESS':
      return { items: action.items, loading: false, error: null, loaded: true };
    case 'FETCH_ERROR':
      return { ...state, loading: false, error: action.error };
    case 'UPSERT': {
      const exists = state.items.some((c) => c.id === action.category.id);
      const items = exists
        ? state.items.map((c) => (c.id === action.category.id ? action.category : c))
        : [...state.items, action.category];
      return { ...state, items };
    }
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

/**
 * Categories are needed by forms, filters and tables across the app,
 * so they are loaded once after sign-in and shared from here.
 * Dispatchers also receive deactivated categories so they can manage them.
 */
export function CategoriesProvider({ children }) {
  const { isAuthenticated, role } = useAuth();
  const [state, dispatch] = useReducer(categoriesReducer, initialState);

  const refresh = useCallback(async () => {
    dispatch({ type: 'FETCH_START' });
    try {
      const items = role === ROLES.DISPATCHER ? await categoriesApi.listAll() : await categoriesApi.listActive();
      dispatch({ type: 'FETCH_SUCCESS', items });
    } catch (error) {
      dispatch({ type: 'FETCH_ERROR', error: error.message });
    }
  }, [role]);

  useEffect(() => {
    if (isAuthenticated) refresh();
    else dispatch({ type: 'RESET' });
  }, [isAuthenticated, refresh]);

  const createCategory = useCallback(async (input) => {
    const category = await categoriesApi.create(input);
    dispatch({ type: 'UPSERT', category });
    return category;
  }, []);

  const updateCategory = useCallback(async (id, changes) => {
    const category = await categoriesApi.update(id, changes);
    dispatch({ type: 'UPSERT', category });
    return category;
  }, []);

  const value = useMemo(() => {
    const byId = new Map(state.items.map((c) => [c.id, c]));
    return {
      ...state,
      categories: state.items,
      activeCategories: state.items.filter((c) => c.active),
      categoryName: (id) => byId.get(Number(id))?.name ?? `Category #${id}`,
      refresh,
      createCategory,
      updateCategory,
    };
  }, [state, refresh, createCategory, updateCategory]);

  return <CategoriesContext.Provider value={value}>{children}</CategoriesContext.Provider>;
}

export function useCategories() {
  const context = useContext(CategoriesContext);
  if (!context) throw new Error('useCategories must be used inside <CategoriesProvider>');
  return context;
}
