import { ReadingProgress } from '../../../../../src/modules/books/domain/value-objects/reading-progress';

describe('ReadingProgress', () => {
  describe('create', () => {
    it('creates reading progress with valid values', () => {
      const progress = ReadingProgress.create(50, 100, 'Halfway through');

      expect(progress.getPercentage()).toBe(50);
      expect(progress.getCurrentPage()).toBe(100);
      expect(progress.getNotes()).toBe('Halfway through');
    });

    it('creates reading progress without notes', () => {
      const progress = ReadingProgress.create(50, 100);

      expect(progress.getPercentage()).toBe(50);
      expect(progress.getCurrentPage()).toBe(100);
      expect(progress.getNotes()).toBeNull();
    });

    it('throws error when percentage is less than 0', () => {
      expect(() => ReadingProgress.create(-1, 100)).toThrow(
        'Percentage must be between 0 and 100',
      );
    });

    it('throws error when percentage is greater than 100', () => {
      expect(() => ReadingProgress.create(101, 100)).toThrow(
        'Percentage must be between 0 and 100',
      );
    });

    it('throws error when current page is negative', () => {
      expect(() => ReadingProgress.create(50, -1)).toThrow(
        'Current page must be non-negative',
      );
    });
  });

  describe('updateProgress', () => {
    it('creates new progress with updated values', () => {
      const progress = ReadingProgress.create(50, 100, 'Original notes');

      const updated = progress.updateProgress(75, 150);

      expect(updated.getPercentage()).toBe(75);
      expect(updated.getCurrentPage()).toBe(150);
      expect(updated.getNotes()).toBe('Original notes');
      expect(progress.getPercentage()).toBe(50);
    });
  });

  describe('updateNotes', () => {
    it('creates new progress with updated notes', () => {
      const progress = ReadingProgress.create(50, 100, 'Original notes');

      const updated = progress.updateNotes('New notes');

      expect(updated.getPercentage()).toBe(50);
      expect(updated.getCurrentPage()).toBe(100);
      expect(updated.getNotes()).toBe('New notes');
      expect(progress.getNotes()).toBe('Original notes');
    });
  });

  describe('equals', () => {
    it('returns true for equal progress values', () => {
      const progress1 = ReadingProgress.create(50, 100, 'Notes');
      const progress2 = ReadingProgress.create(50, 100, 'Notes');

      expect(progress1.equals(progress2)).toBe(true);
    });

    it('returns false for different percentage', () => {
      const progress1 = ReadingProgress.create(50, 100);
      const progress2 = ReadingProgress.create(75, 100);

      expect(progress1.equals(progress2)).toBe(false);
    });

    it('returns false for different current page', () => {
      const progress1 = ReadingProgress.create(50, 100);
      const progress2 = ReadingProgress.create(50, 150);

      expect(progress1.equals(progress2)).toBe(false);
    });

    it('returns false for different notes', () => {
      const progress1 = ReadingProgress.create(50, 100, 'Notes 1');
      const progress2 = ReadingProgress.create(50, 100, 'Notes 2');

      expect(progress1.equals(progress2)).toBe(false);
    });
  });
});

