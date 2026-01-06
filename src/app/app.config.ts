import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { AllEnterpriseModule, ModuleRegistry } from 'ag-grid-enterprise';

// Register AG-Grid Enterprise modules
ModuleRegistry.registerModules([AllEnterpriseModule]);

export const appConfig: ApplicationConfig = {
  providers: [provideZoneChangeDetection({ eventCoalescing: true })],
};
