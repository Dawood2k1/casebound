/**
 * Jest configuration for rendered React Native interaction tests.
 * Engine and source-contract suites remain fast standalone Node checks.
 */
module.exports = {
  preset: 'jest-expo',
  testMatch: ['<rootDir>/tests/**/*.render.test.js'],
  clearMocks: true,
};
