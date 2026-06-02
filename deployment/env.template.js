/**
 * Runtime Environment Configuration Template
 * 
 * This file is processed by docker-entrypoint.sh to inject environment variables
 * DO NOT modify this file directly - use Docker environment variables instead
 */
(function(window) {
  window.env = window.env || {};
  
  // API Configuration
  window.env.starterApiUrl = '${STARTER_API_URL}';
  
})(this);
