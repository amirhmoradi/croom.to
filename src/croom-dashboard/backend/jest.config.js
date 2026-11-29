/** Jest runs the TypeScript tests under src/__tests__ directly through ts-jest. */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.test.ts'],
  // A signing secret for the tests: there is no built-in one any more (security.ts).
  setupFiles: ['<rootDir>/src/__tests__/env.ts'],
  // The first test of a file pays for compiling everything the file loads. On a cold cache with every file compiling
  // at once (CI starts that way each time) that alone has taken more than Jest's 5 seconds for the tests that load the
  // whole app. No test here waits on the clock: the 10-second rules run on a faked one.
  testTimeout: 30000,
};
