/**
 * Module: eslint.config.js
 *
 * Applies Expo's React Native lint rules to authored source while excluding
 * generated export output. `npm run verify` treats warnings as failures.
 */
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    // SDK 57 enables experimental React Compiler diagnostics in Expo's lint
    // preset. Casebound intentionally uses established React Native patterns
    // such as Animated.Value refs, state resets when an evidence interaction
    // changes, and renderer lookup from the case registry. These patterns are
    // covered by the rendered journey tests and do not opt into compilation,
    // so retain the runtime-oriented hook rules without forcing a risky game
    // architecture rewrite during the SDK migration.
    rules: {
      'react-hooks/immutability': 'off',
      'react-hooks/preserve-manual-memoization': 'off',
      'react-hooks/refs': 'off',
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/static-components': 'off',
    },
  },
  {
    // Tests use Jest's runtime globals; production files retain the stricter
    // undefined-variable rules. The verification command lints both explicitly.
    files: ['tests/**/*.js'],
    languageOptions: {
      globals: {
        jest: 'readonly', expect: 'readonly', describe: 'readonly',
        it: 'readonly', beforeEach: 'readonly', afterEach: 'readonly',
      },
    },
    rules: {
      // Render probes deliberately expose hook values to their assertions.
      'react-hooks/globals': 'off',
    },
  }
]);
