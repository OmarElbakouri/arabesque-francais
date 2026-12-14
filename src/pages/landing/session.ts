/**
 * Whether the saved login is still usable. The persisted auth state alone can outlive the token, so the landing
 * also reads the token's own expiry (no server call). A token without a readable expiry counts as valid.
 */
export function hasLiveSession(isAuthenticated: boolean): boolean {
  if (!isAuthenticated) return false;
  let token: string | null = null;
  try { token = localStorage.getItem('jwt_token'); } catch { return false; }
  if (!token) return false;
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { exp } = JSON.parse(atob(payload.padEnd(payload.length + (4 - payload.length % 4) % 4, '=')));
    return typeof exp !== 'number' || exp * 1000 > Date.now();
  } catch {
    return true;
  }
}
