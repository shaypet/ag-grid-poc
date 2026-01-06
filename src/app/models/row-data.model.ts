export interface RowData {
  id: number;
  colA: string;
  colB: string;
  colC: string;
  colD: string;
  colE: string;
}

export interface FetchRowsResponse {
  rows: RowData[];
  totalCount: number;
}
