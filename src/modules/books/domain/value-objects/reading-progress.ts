export class ReadingProgress {
  private constructor(
    private readonly percentage: number,
    private readonly currentPage: number,
    private readonly notes: string | null,
  ) {
    if (percentage < 0 || percentage > 100) {
      throw new Error('Percentage must be between 0 and 100');
    }
    if (currentPage < 0) {
      throw new Error('Current page must be non-negative');
    }
  }

  static create(
    percentage: number,
    currentPage: number,
    notes: string | null = null,
  ): ReadingProgress {
    return new ReadingProgress(percentage, currentPage, notes);
  }

  static from(percentage: number, currentPage: number, notes: string | null = null): ReadingProgress {
    return new ReadingProgress(percentage, currentPage, notes);
  }

  getPercentage(): number {
    return this.percentage;
  }

  getCurrentPage(): number {
    return this.currentPage;
  }

  getNotes(): string | null {
    return this.notes;
  }

  updateProgress(percentage: number, currentPage: number): ReadingProgress {
    return new ReadingProgress(percentage, currentPage, this.notes);
  }

  updateNotes(notes: string | null): ReadingProgress {
    return new ReadingProgress(this.percentage, this.currentPage, notes);
  }

  equals(other: ReadingProgress): boolean {
    return (
      this.percentage === other.percentage &&
      this.currentPage === other.currentPage &&
      this.notes === other.notes
    );
  }
}

