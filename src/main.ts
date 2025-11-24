import { bootstrapApplication } from '@angular/platform-browser';
import { RouteReuseStrategy, provideRouter, withPreloading, PreloadAllModules } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';
import { Capacitor } from '@capacitor/core';

import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';

// Configurar jeep-sqlite para web
if (Capacitor.getPlatform() === 'web') {
  import('jeep-sqlite/dist/components/jeep-sqlite').then((module) => {
    console.log('jeep-sqlite module loaded');
    // Definir el custom element manualmente si no existe
    if (!customElements.get('jeep-sqlite')) {
      customElements.define('jeep-sqlite', (module as any).JeepSqlite);
    }
    console.log('jeep-sqlite loaded for web');
  }).catch(error => {
    console.error('Error loading jeep-sqlite:', error);
  });
}

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
    provideRouter(routes, withPreloading(PreloadAllModules)),
  ],
});
