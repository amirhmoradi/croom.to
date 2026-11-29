/** Jest runs this before each test file: sign-ins need a real JWT_SECRET, and the tests' is this one. */
process.env.JWT_SECRET = 'test-only-signing-secret-0123456789abcdef';
