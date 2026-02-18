import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

/**
 * HTTP Interceptor that adds JWT Bearer token to all outgoing requests
 * For Remote Starter microfrontend - gets token from localStorage (set by shell)
 * and handles token expiration by redirecting to login with returnUrl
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
      console.warn('[Starter] Failed to parse authzData from localStorage:', e);
    }
  }

  // If we have a token, add it to the request
  if (token) {
    const cloned = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`)
    });
    return next(cloned).pipe(
      catchError((error: HttpErrorResponse) => {
        // Handle 401 Unauthorized - token expired or invalid
        if (error.status === 401) {
          console.error('[Starter] Token expired, redirecting to login');
          // Clear auth data
          localStorage.removeItem('authzData');
          
          // Redirect to shell app login with returnUrl
          window.location.href = '/login?returnUrl=' + encodeURIComponent(window.location.pathname);
        }
        
        return throwError(() => error);
      })
    );
  }

  return next(req);
};
