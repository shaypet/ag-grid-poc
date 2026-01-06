import { Injectable } from '@angular/core';
import { FetchRowsResponse, RowData } from '../models/row-data.model';

@Injectable({
  providedIn: 'root',
})
export class MockDataService {
  private readonly TOTAL_ROWS = 100000;
  private readonly SIMULATED_DELAY_MS = 2000;

  /**
   * Simulates a server-side API call that returns a block of rows.
   * Each row has values in format: rowNumber + column letter (e.g., "1a", "1b", etc.)
   */
  fetchRows(startRow: number, endRow: number): Promise<FetchRowsResponse> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const rows: RowData[] = [];

        // Generate rows for the requested range
        const actualEndRow = Math.min(endRow, this.TOTAL_ROWS);

        for (let i = startRow; i < actualEndRow; i++) {
          const rowNumber = i + 1; // 1-based row numbers for display
          rows.push({
            id: rowNumber,
            colA: `${rowNumber}a`,
            colB: `${rowNumber}b`,
            colC: `${rowNumber}c`,
            colD: `${rowNumber}d`,
            colE: `${rowNumber}e`,
          });
        }

        console.log(
          `[MockDataService] Fetched rows ${startRow} to ${actualEndRow} (${rows.length} rows)`
        );

        resolve({
          rows,
          totalCount: this.TOTAL_ROWS,
        });
      }, this.SIMULATED_DELAY_MS);
    });
  }

  /**
   * Returns the total number of rows available
   */
  getTotalRowCount(): number {
    return this.TOTAL_ROWS;
  }
}
