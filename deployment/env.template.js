(function (window) {
  window.env = window.env || {};

  window.env.starterApiUrl = '${STARTER_API_URL}';

  window.env.production = '${PRODUCTION}' === 'true';
})(this);
