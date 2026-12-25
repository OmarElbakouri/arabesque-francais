import { useAuthStore } from '@/stores/authStore';

/**
 * Logins last 30 days, so the plan saved at login can be out of date: an admin may have activated it since.
 * Reads it again when the site opens and each time the student comes back to it.
 */
export function startPlanRefresh() {
  let last = 0;
  const refresh = () => {
    const { user, isAuthenticated, fetchUserPlan } = useAuthStore.getState();
    if (document.visibilityState !== 'visible' || !isAuthenticated || user?.role !== 'USER') return;
    if (!localStorage.getItem('jwt_token') || Date.now() - last < 15_000) return;
    last = Date.now();
    fetchUserPlan();
  };
  refresh();
  document.addEventListener('visibilitychange', refresh);
}
