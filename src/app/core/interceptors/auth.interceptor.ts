import { HttpInterceptorFn } from '@angular/common/http';

/**
 * HTTP Interceptor that adds JWT Bearer token to all outgoing requests
 * For Remote IAM microfrontend - gets token from localStorage (set by shell)
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Skip token for OIDC endpoints
  if (req.url.includes('/connect/token') || req.url.includes('/authorize')) {
    return next(req);
  }

  // Get token from localStorage (set by shell application)
  const authzData = localStorage.getItem('authzData');
  let token: string | null = null;

  if (authzData) {
    try {
      const parsed = JSON.parse(authzData);
      token = parsed.accessToken || parsed.access_token;
    } catch (e) {
      // Failed to parse, continue without token
      console.warn('Failed to parse authzData from localStorage:', e);
    }
  }

  // If we have a token, add it to the request
  if (token) {
    const cloned = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`)
    });
    return next(cloned);
  }

  return next(req);
};