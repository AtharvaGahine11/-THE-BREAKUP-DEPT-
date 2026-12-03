import { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { MotionProvider } from './providers/MotionProvider';
import { SoundProvider } from './providers/SoundProvider';
import { ToastProvider, useToast } from './providers/ToastProvider';
import useAuthStore from '../features/auth/authStore';
import { setUnauthorizedHandler } from '../services/api';
import router from './router';

function AppBootstrap() {
  const hydrate = useAuthStore((s) => s.hydrate);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const { showToast } = useToast();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearAuth();
      showToast('Your session expired. Please log in again.');
      router.navigate('/login', { replace: true });
    });
    return () => setUnauthorizedHandler(null);
  }, [clearAuth, showToast]);

  return <RouterProvider router={router} />;
}

export function App() {
  return (
    <MotionProvider>
      <SoundProvider>
        <ToastProvider>
          <AppBootstrap />
        </ToastProvider>
      </SoundProvider>
    </MotionProvider>
  );
}

export default App;
