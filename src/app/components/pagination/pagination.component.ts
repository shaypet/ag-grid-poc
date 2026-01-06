import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="pagination-container">
      <div class="pagination-info">
        <span>Page {{ currentPage }} of {{ totalPages }}</span>
        <span class="separator">|</span>
        <span>Rows {{ startRow + 1 }} - {{ endRow }} of {{ totalItems }}</span>
      </div>

      <div class="pagination-controls">
        <button
          class="page-btn nav-btn"
          [disabled]="currentPage === 1"
          (click)="goToPage(1)"
          title="First page"
        >
          ««
        </button>
        <button
          class="page-btn nav-btn"
          [disabled]="currentPage === 1"
          (click)="goToPage(currentPage - 1)"
          title="Previous page"
        >
          «
        </button>

        @for (page of visiblePages; track page) { @if (page === -1) {
        <span class="ellipsis">...</span>
        } @else {
        <button
          class="page-btn"
          [class.active]="page === currentPage"
          (click)="goToPage(page)"
        >
          {{ page }}
        </button>
        } }

        <button
          class="page-btn nav-btn"
          [disabled]="currentPage === totalPages"
          (click)="goToPage(currentPage + 1)"
          title="Next page"
        >
          »
        </button>
        <button
          class="page-btn nav-btn"
          [disabled]="currentPage === totalPages"
          (click)="goToPage(totalPages)"
          title="Last page"
        >
          »»
        </button>
      </div>
    </div>
  `,
  styles: [
    `
      .pagination-container {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 16px;
        background: #f8f9fa;
        border-top: 1px solid #dde2eb;
        font-size: 14px;
      }

      .pagination-info {
        color: #666;
      }

      .separator {
        margin: 0 8px;
        color: #ccc;
      }

      .pagination-controls {
        display: flex;
        align-items: center;
        gap: 4px;
      }

      .page-btn {
        min-width: 32px;
        height: 32px;
        padding: 0 8px;
        border: 1px solid #dde2eb;
        background: white;
        color: #333;
        cursor: pointer;
        border-radius: 4px;
        font-size: 13px;
        transition: all 0.15s ease;
      }

      .page-btn:hover:not(:disabled):not(.active) {
        background: #e9ecef;
        border-color: #adb5bd;
      }

      .page-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      .page-btn.active {
        background: #2196f3;
        border-color: #2196f3;
        color: white;
        font-weight: 600;
      }

      .nav-btn {
        font-weight: bold;
      }

      .ellipsis {
        padding: 0 8px;
        color: #999;
      }
    `,
  ],
})
export class PaginationComponent implements OnChanges {
  @Input() totalItems = 0;
  @Input() rowsPerPage = 50;
  @Input() startRow = 0;
  @Input() endRow = 0;
  @Input() activePage = 0; // When > 0, use this as currentPage directly

  @Output() pageChange = new EventEmitter<number>();

  currentPage = 1;
  totalPages = 1;
  visiblePages: number[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    this.calculatePagination();
  }

  private calculatePagination(): void {
    // Calculate total pages
    this.totalPages = Math.max(
      1,
      Math.ceil(this.totalItems / this.rowsPerPage)
    );

    // Use activePage if provided, otherwise calculate from startRow
    if (this.activePage > 0) {
      this.currentPage = this.activePage;
    } else if (this.startRow >= 0 && this.rowsPerPage > 0) {
      this.currentPage = Math.floor(this.startRow / this.rowsPerPage) + 1;
    }

    // Ensure currentPage is within bounds
    this.currentPage = Math.max(1, Math.min(this.currentPage, this.totalPages));

    // Calculate visible page numbers
    this.calculateVisiblePages();
  }

  private calculateVisiblePages(): void {
    const maxVisible = 10;
    const pages: number[] = [];

    if (this.totalPages <= maxVisible) {
      // Show all pages
      for (let i = 1; i <= this.totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(1);

      // Calculate range around current page (show 8 pages between first and last)
      const sidePages = 4; // pages on each side of current
      let start = Math.max(2, this.currentPage - sidePages);
      let end = Math.min(this.totalPages - 1, this.currentPage + sidePages);

      // Adjust to always show 8 middle pages
      const middleCount = end - start + 1;
      if (middleCount < 8) {
        if (start === 2) {
          end = Math.min(this.totalPages - 1, start + 7);
        } else if (end === this.totalPages - 1) {
          start = Math.max(2, end - 7);
        }
      }

      if (start > 2) {
        pages.push(-1); // ellipsis
      }

      // Pages around current
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (end < this.totalPages - 1) {
        pages.push(-1); // ellipsis
      }

      // Always show last page
      pages.push(this.totalPages);
    }

    this.visiblePages = pages;
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.pageChange.emit(page);
    }
  }
}
