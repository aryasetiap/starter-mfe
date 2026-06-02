export const environment = {
  production: false,
  apiUrl:
    (window as any)?.env?.starterApiUrl ||
    (window.parent !== window ? (window.parent as any)?.env?.starterApiUrl : null) ||
    'http://localhost:5000',
};
