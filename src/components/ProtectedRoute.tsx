import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore, UserRole } from '@/stores/authStore';
import { useEffect, useState, useRef, useCallback } from 'react';
import api from '@/lib/api';
import { hasLiveSession } from '@/pages/landing/session';

// Kept across app launches (sessionStorage is empty each time the installed app opens), so a slow or failed status
// call never sends a student who already did the level test back to it.
const doneKey = (userId: string) => `orientation_done_${userId}`;
const isDone = (userId: string) => sessionStorage.getItem('orientationCompleted') === 'true' || localStorage.getItem(doneKey(userId)) === 'true';
const rememberDone = (userId?: string) => {
  sessionStorage.setItem('orientationCompleted', 'true');
  if (userId) localStorage.setItem(doneKey(userId), 'true');
};

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: UserRole;
}

export const ProtectedRoute = ({ children, requiredRole }: ProtectedRouteProps) => {
  const { isAuthenticated: savedLogin, user } = useAuthStore();
  const isAuthenticated = hasLiveSession(savedLogin);   // the saved state can outlive the token
  const location = useLocation();
  const [status, setStatus] = useState<'loading' | 'ready' | 'needs-orientation'>('loading');

  // Use refs to track state across renders without triggering re-renders
  const isCheckingRef = useRef(false);
  const checkedForUserRef = useRef<string | null>(null);
  const orientationCompletedRef = useRef(false);

  // Check if this user type needs orientation check
  const needsOrientationCheck = useCallback(() => {
    if (!user) return false;
    if (user.role === 'ADMIN' || user.role === 'COMMERCIAL') return false;
    if (location.pathname === '/orientation-test') return false;
    return true;
  }, [user, location.pathname]);

  useEffect(() => {
    // If coming from orientation test with success flag, mark as completed
    const fromOrientationTest = (location.state as any)?.fromOrientationTest === true;
    if (fromOrientationTest) {
      orientationCompletedRef.current = true;
      rememberDone(user?.id);
      setStatus('ready');
      return;
    }

    // Not authenticated - will redirect
    if (!isAuthenticated || !user) {
      setStatus('ready');
      return;
    }

    // Already on orientation test page - just render
    if (location.pathname === '/orientation-test') {
      setStatus('ready');
      return;
    }

    // Admin/Commercial don't need orientation
    if (!needsOrientationCheck()) {
      setStatus('ready');
      return;
    }

    // Already confirmed completed for this user
    if (orientationCompletedRef.current && checkedForUserRef.current === user.id) {
      setStatus('ready');
      return;
    }

    // User changed - reset tracking
    if (checkedForUserRef.current !== user.id) {
      checkedForUserRef.current = null;
      orientationCompletedRef.current = false;
      isCheckingRef.current = false;
    }

    // Already known on this device (fast path)
    if (isDone(user.id)) {
      orientationCompletedRef.current = true;
      checkedForUserRef.current = user.id;
      setStatus('ready');
      return;
    }

    // Already checking - don't start another check
    if (isCheckingRef.current) {
      return;
    }

    // Already checked for this user - use cached result
    if (checkedForUserRef.current === user.id) {
      setStatus(orientationCompletedRef.current ? 'ready' : 'needs-orientation');
      return;
    }

    // Need to check with backend
    let cancelled = false;
    const checkWithBackend = async () => {
      isCheckingRef.current = true;
      setStatus('loading');

      // Add timeout to prevent indefinite loading
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Timeout')), 5000)
      );

      try {
        const response = await Promise.race([
          api.get('/orientation-test/status'),
          timeoutPromise
        ]);
        if (cancelled) return;
        checkedForUserRef.current = user.id;

        if (response.data.completed) {
          orientationCompletedRef.current = true;
          rememberDone(user.id);
          setStatus('ready');
        } else {
          orientationCompletedRef.current = false;
          sessionStorage.removeItem('orientationCompleted');
          sessionStorage.removeItem('orientationResult');
          setStatus('needs-orientation');
        }
      } catch (error) {
        if (cancelled) return;
        console.error('Failed to check orientation status:', error);
        // On error or timeout, redirect to orientation test for safety
        // This ensures new users always see the test
        checkedForUserRef.current = user.id;
        orientationCompletedRef.current = false;
        setStatus('needs-orientation');
      } finally {
        isCheckingRef.current = false;
      }
    };

    checkWithBackend();

    // Cleanup: prevent stuck ref and stale state updates on re-render
    return () => {
      cancelled = true;
      isCheckingRef.current = false;
    };
  }, [isAuthenticated, user?.id, location.pathname, location.state, needsOrientationCheck]);

  // Not authenticated - redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Redirect COMMERCIAL users to their dashboard
  if (user?.role === 'COMMERCIAL' && !location.pathname.startsWith('/commercial')) {
    return <Navigate to="/commercial" replace />;
  }

  // Check required role
  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/courses" replace />;
  }

  // Loading state
  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Needs orientation - redirect to test
  if (status === 'needs-orientation') {
    return <Navigate to="/orientation-test" replace />;
  }

  return <>{children}</>;
};
