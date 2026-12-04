import js from '@eslint/js';
import globals from 'globals';

export default [
  js.configs.recommended,
  {
    files: ['src/**/*.js', 'test/**/*.js', 'eslint.config.js'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: globals.node },
  },
  {
    files: ['public/**/*.js'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: globals.browser },
  },
  {
    rules: {
      'no-console': ['warn', { allow: ['error'] }],
      'no-unused-vars': 'error',
      'prefer-const': 'error',
      eqeqeq: 'error',
      complexity: ['warn', 8],
      'max-lines-per-function': ['warn', 60],
    },
  },
];
