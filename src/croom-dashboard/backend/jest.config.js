/** Jest runs the TypeScript tests under src/__tests__ directly through ts-jest. */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.test.ts'],
  // A signing secret for the tests: there is no built-in one any more (security.ts).
  setupFiles: ['<rootDir>/src/__tests__/env.ts'],
};
