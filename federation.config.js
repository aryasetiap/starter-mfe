const { withNativeFederation } = require('@angular-architects/native-federation/config');
const naming = require('./remote-naming');

module.exports = withNativeFederation({
  name: naming.kebab,

  exposes: {
    './WebComponent': './src/app/core/remote-entry/remote-entry.element.ts',
  },

  // Remote is self-contained (bundles its own Angular/ng-zorro/rxjs).
  // Only share zone.js to avoid double-patching browser globals.
  shared: {
    'zone.js': { singleton: true, strictVersion: false, requiredVersion: 'auto' },
  },

  skip: [
    '@softarc/native-federation-node',
    'rxjs/ajax',
    'rxjs/fetch',
    'rxjs/testing',
    'rxjs/webSocket',
  ],

  features: {
    ignoreUnusedDeps: true,
  },
});
