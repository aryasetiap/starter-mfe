/**
 * Production Environment Configuration
 */
export const environment = {
  production: true,
  remoteMfeName: 'remoteIam',
  
  // Production URL (Kong Gateway)
  remoteBaseUrl: 'https://demo-coreapbn.kemenkeu.go.id/mfe/iam',
  
  // Backend IAM API
  apiUrl: 'https://demo-coreapbn.kemenkeu.go.id/api/apbn/iam/api'
};
