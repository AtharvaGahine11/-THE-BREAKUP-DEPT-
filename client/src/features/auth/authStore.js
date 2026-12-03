import { create } from 'zustand';
import api, { AUTH_TOKEN_KEY, GUEST_TOKEN_KEY } from '../../services/api';
import storage from '../../services/storage';

export const useAuthStore = create((set, get) => ({
  user: null,
  token: storage.get(AUTH_TOKEN_KEY, null),
  initialized: false,
  loading: false,

  setAuth: (user, token) => {
    storage.set(AUTH_TOKEN_KEY, token);
    set({ user, token, initialized: true });
  },

  clearAuth: () => {
    storage.remove(AUTH_TOKEN_KEY);
    set({ user: null, token: null, initialized: true });
  },

  updateUser: (user) => {
    set({ user });
  },

  hydrate: async () => {
    const existingToken = storage.get(AUTH_TOKEN_KEY, null);
    if (!existingToken) {
      set({ user: null, token: null, initialized: true });
      return;
    }

    try {
      const res = await api.get('/auth/me');
      set({ user: res.data.data.user, token: existingToken, initialized: true });
    } catch {
      storage.remove(AUTH_TOKEN_KEY);
      set({ user: null, token: null, initialized: true });
    }
  },

  register: async ({ displayName, email, password, guestToken }) => {
    set({ loading: true });
    try {
      const activeGuestToken =
        guestToken || storage.get(GUEST_TOKEN_KEY, null, 'session');
      const res = await api.post('/auth/register', {
        displayName,
        email,
        password,
        ...(activeGuestToken ? { guestToken: activeGuestToken } : {}),
      });
      const { user, token } = res.data.data;
      if (activeGuestToken) {
        storage.remove(GUEST_TOKEN_KEY, 'session');
      }
      get().setAuth(user, token);
      return user;
    } finally {
      set({ loading: false });
    }
  },

  login: async ({ email, password }) => {
    set({ loading: true });
    try {
      const res = await api.post('/auth/login', { email, password });
      const { user, token } = res.data.data;
      get().setAuth(user, token);
      return user;
    } finally {
      set({ loading: false });
    }
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Clear local session regardless of network response
    }
    get().clearAuth();
  },
}));

export default useAuthStore;
