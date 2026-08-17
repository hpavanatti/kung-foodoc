const neostandard = require('neostandard')

module.exports = [
  {
    ignores: [
      'examples/**',
      'template/**',
      'src/static/**',
      'test-src/**',
      '.test/**'
    ]
  },
  ...neostandard(),
  {
    rules: {
      'no-console': 'off',
      'space-before-function-paren': 'off'
    }
  }
]
