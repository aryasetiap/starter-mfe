import { environment } from '../../environments/environment';

/**
 * Remote IAM MFE configuration constants
 */
export const REMOTE_CONFIG = {
  NAME: 'remoteModuleX',
  DISPLAY_NAME: 'ModuleX',
  
  /**
   * Get base URL for assets based on environment
   * 
   * Development (localhost:4202 standalone): '' (relative path)
   * Development (localhost:4200 via shell): 'http://localhost:4202'
   * Production (Kong Gateway): 'http://10.123.123.148/fe/remote-module-x'
   */
  get ASSETS_BASE_URL(): string {
    if (environment.production) {
      // Production: always use Kong Gateway URL
      return environment.remoteBaseUrl;
    }
    
    // Development: detect if accessed from shell or standalone
    if (typeof window !== 'undefined') {
      const currentPort = window.location.port;
      
      // Accessed from shell (port 4200)
      if (currentPort === '4200') {
        return environment.remoteBaseUrl;
      }
      
      // Accessed standalone (port 4202) - use relative path
      return '';
    }
    
    return '';
  }
} as const;

/**
 * Event names for cross-MFE communication
 */
export const REMOTE_EVENTS = {
  THEME_CHANGE: 'theme:change',
  AUTH_LOGOUT: 'auth:logout',
  AUTH_LOGIN: 'auth:login',
  AUTH_TOKEN_EXPIRED: 'auth:token-expired'
} as const;

export type RemoteEventName = typeof REMOTE_EVENTS[keyof typeof REMOTE_EVENTS];
