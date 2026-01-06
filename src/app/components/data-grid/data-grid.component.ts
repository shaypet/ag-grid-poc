import { Component, inject, OnInit } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { AgGridAngular } from 'ag-grid-angular';
import {
  BodyScrollEvent,
  ColDef,
  GridApi,
  GridReadyEvent,
  IServerSideDatasource,
  IServerSideGetRowsParams,
  StatusPanelDef,
} from 'ag-grid-enterprise';
import { MockDataService } from '../../services/mock-data.service';
import { PaginationComponent } from '../pagination/pagination.component';

@Component({
  selector: 'app-data-grid',
  standalone: true,
  imports: [AgGridAngular, PaginationComponent, DecimalPipe],
  templateUrl: './data-grid.component.html',
  styleUrl: './data-grid.component.scss',
})
export class DataGridComponent implements OnInit {
  private mockDataService = inject(MockDataService);
  private gridApi!: GridApi;

  // Column definitions
  columnDefs: ColDef[] = [
    { field: 'id', headerName: 'ID', width: 100 },
    { field: 'colA', headerName: 'Column A', width: 150 },
    { field: 'colB', headerName: 'Column B', width: 150 },
    { field: 'colC', headerName: 'Column C', width: 150 },
    { field: 'colD', headerName: 'Column D', width: 150 },
    { field: 'colE', headerName: 'Column E', width: 150 },
  ];

  // Default column configuration
  defaultColDef: ColDef = {
    resizable: true,
  };

  // Status bar configuration (Enterprise feature)
  statusBar: { statusPanels: StatusPanelDef[] } = {
    statusPanels: [
      { statusPanel: 'agTotalRowCountComponent', align: 'left' },
      { statusPanel: 'agFilteredRowCountComponent', align: 'left' },
    ],
  };

  // Cache configuration for server-side row model
  cacheBlockSize = 100;
  maxBlocksInCache = 10;
  // Initial row count for scrollbar sizing
  serverSideInitialRowCount = 100000;

  // Server-side datasource
  serverSideDatasource!: IServerSideDatasource;

  // Pagination state
  totalItems = 100000;
  rowsPerPage = 50; // Will be calculated based on visible rows
  visibleStartRow = 0;
  visibleEndRow = 0;
  activePage = 0; // When clicking a page, set this directly
  private isPageClick = false; // Flag to prevent scroll from resetting activePage

  ngOnInit(): void {
    this.createDatasource();
  }

  /**
   * Creates the datasource for server-side row model
   */
  private createDatasource(): void {
    this.serverSideDatasource = {
      getRows: (params: IServerSideGetRowsParams) => {
        const startRow = params.request.startRow ?? 0;
        const endRow = params.request.endRow ?? 100;

        console.log(
          `[SSRM Datasource] Requesting rows from ${startRow} to ${endRow}`
        );

        this.mockDataService
          .fetchRows(startRow, endRow)
          .then((response) => {
            this.totalItems = response.totalCount;
            params.success({
              rowData: response.rows,
              rowCount: response.totalCount,
            });
          })
          .catch((error) => {
            console.error('[SSRM Datasource] Error fetching rows:', error);
            params.fail();
          });
      },
    };
  }

  /**
   * Called when the grid is ready
   */
  onGridReady(params: GridReadyEvent): void {
    this.gridApi = params.api;
    console.log('[Grid] Grid is ready with Server-Side Row Model');
    this.updateVisibleRows();
  }

  /**
   * Called on scroll - update pagination live
   */
  onBodyScroll(event: BodyScrollEvent): void {
    // If this scroll was triggered by a page click, don't reset activePage
    if (this.isPageClick) {
      return;
    }
    this.activePage = 0; // Reset so it calculates from scroll position
    this.updateVisibleRows();
  }

  /**
   * Update visible row range for pagination
   */
  private updateVisibleRows(): void {
    if (!this.gridApi) return;

    const firstRow = this.gridApi.getFirstDisplayedRowIndex();
    const lastRow = this.gridApi.getLastDisplayedRowIndex();

    this.visibleStartRow = Math.max(0, firstRow);
    this.visibleEndRow = Math.min(lastRow + 1, this.totalItems);
    this.rowsPerPage = Math.max(1, this.visibleEndRow - this.visibleStartRow);
  }

  /**
   * Handle page change from pagination component
   */
  onPageChange(page: number): void {
    if (!this.gridApi) return;

    // Set flag to prevent scroll event from resetting activePage
    this.isPageClick = true;

    // Set activePage directly so pagination highlights correctly immediately
    this.activePage = page;

    const targetRow = (page - 1) * this.rowsPerPage;
    this.visibleStartRow = targetRow;
    this.visibleEndRow = Math.min(
      targetRow + this.rowsPerPage,
      this.totalItems
    );

    this.gridApi.ensureIndexVisible(targetRow, 'top');

    // Reset flag after scroll completes
    setTimeout(() => {
      this.isPageClick = false;
    }, 500);
  }
}
