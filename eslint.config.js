const neostandard = require('neostandard')

module.exports = [
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      'examples/**',
      'template/**',
      'src/static/**',
      'test-src/**',
      '.test/**'
    ]
  },
  ...neostandard(),
  {
    languageOptions: {
      globals: {
        env: 'readonly'
      }
    },
    rules: {
      'no-console': 'off',
      'space-before-function-paren': 'off'
    }
  }
]
