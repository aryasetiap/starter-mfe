const { withNativeFederation, shareAll } = require('@angular-architects/native-federation/config');
const naming = require('./remote-naming');

module.exports = withNativeFederation({
  name: naming.kebab,

  exposes: {
    './WebComponent': './src/app/core/remote-entry/remote-entry.element.ts',
  },

  shared: {
    ...shareAll({ singleton: false, strictVersion: false, requiredVersion: 'auto' }),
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
