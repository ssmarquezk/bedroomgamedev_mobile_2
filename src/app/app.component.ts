import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './services/auth.service';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { 
  IonApp, 
  IonSplitPane, 
  IonMenu, 
  IonContent, 
  IonList, 
  IonListHeader, 
  IonNote, 
  IonMenuToggle, 
  IonItem, 
  IonIcon, 
  IonLabel, 
  IonRouterOutlet 
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  libraryOutline, 
  bookmarkOutline, 
  addCircleOutline, 
  personOutline, 
  logOutOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  imports: [
    RouterLink, 
    RouterLinkActive, 
    IonApp, 
    IonSplitPane, 
    IonMenu, 
    IonContent, 
    IonList, 
    IonListHeader, 
    IonNote, 
    IonMenuToggle, 
    IonItem, 
    IonIcon, 
    IonLabel, 
    IonRouterOutlet
  ],
})
export class AppComponent {
  public appPages = [
    { title: 'Tutoriales', url: '/tutoriales', icon: 'library-outline' },
    { title: 'Mis Tutoriales', url: '/mis-tutoriales', icon: 'bookmark-outline' },
    { title: 'Crear Tutorial', url: '/crear-tutorial', icon: 'add-circle-outline' },
    { title: 'Mi Cuenta', url: '/mi-cuenta', icon: 'person-outline' },
  ];

  constructor(
    private router: Router,
    private authService: AuthService
  ) {
    addIcons({ 
      libraryOutline, 
      bookmarkOutline, 
      addCircleOutline, 
      personOutline, 
      logOutOutline
    });
  }

  async logout() {
    await this.authService.logout();
    this.router.navigate(['/login']);
  }
}
