import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { hasLiveSession } from './landing/session';

/** Where the installed app opens (start_url in manifest.webmanifest): the courses, or the login page. */
export default function AppStart() {
  const { isAuthenticated, user } = useAuthStore();
  if (!hasLiveSession(isAuthenticated)) return <Navigate to="/login" replace />;
  return <Navigate to={user?.role === 'ADMIN' ? '/admin' : '/courses'} replace />;
}
