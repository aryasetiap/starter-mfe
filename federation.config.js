const { withNativeFederation, shareAll } = require('@angular-architects/native-federation/config');

module.exports = withNativeFederation({

  name: 'remoteModuleX',

  exposes: {
    './web-components': './src/bootstrap.ts'
  },

  shared: {
    ...shareAll({ singleton: true, strictVersion: false, requiredVersion: false })
  },

  skip: [
    'rxjs/ajax',
    'rxjs/fetch',
    'rxjs/testing',
    'rxjs/webSocket',
    // Add further packages you don't need at runtime

    // Skip keu-design-system to use direct file imports
    'keu-design-system',
    
    // Skip ng-zorro-antd to avoid federation issues with large library
    'ng-zorro-antd',
    '@ant-design/icons-angular',
    '@angular/cdk',
  ],

  features: {
    // For more performance and avoiding
    ignoreUnusedDeps: true
  }
  
});
