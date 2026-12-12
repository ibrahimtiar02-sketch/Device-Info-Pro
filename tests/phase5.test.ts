import { DIAGNOSTIC_TESTS } from '../src/features/tests/testsCatalog';

describe('Phase 5 Diagnostic Center', () => {
  it('defines exactly 20 unique diagnostic tests', () => {
    expect(DIAGNOSTIC_TESTS).toHaveLength(20);
    const ids = new Set(DIAGNOSTIC_TESTS.map((t) => t.id));
    expect(ids.size).toBe(20);
  });

  it('includes localized Arabic and English names and instructions for every test', () => {
    for (const test of DIAGNOSTIC_TESTS) {
      expect(test.nameEn.length).toBeGreaterThan(2);
      expect(test.nameAr.length).toBeGreaterThan(2);
      expect(test.instructionsEn.length).toBeGreaterThan(5);
      expect(test.instructionsAr.length).toBeGreaterThan(5);
    }
  });
});
