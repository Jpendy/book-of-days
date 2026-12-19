# Lens: tests

- **Gaps.** Name a line you could break with every check still passing. Report it if the break would hurt someone.
- **Fake tests.** Would the test fail if the code were wrong? Watch for mocks that return what the test then asserts, and assertions on values the test set up.
- **Right level.** Logic gets a unit test. Anything that depends on the database uses a real one, never a mock.
- **Too many.** A test that fails only when another one does, tests a library, or breaks on a harmless refactor should be deleted.
