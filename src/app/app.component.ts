import { Component } from '@angular/core';
import { DataGridComponent } from './components/data-grid/data-grid.component';

@Component({
  selector: 'app-root',
  imports: [DataGridComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  title = 'ag-grid-poc';
}
