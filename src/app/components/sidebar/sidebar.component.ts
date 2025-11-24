import { Component } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonMenu,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonIcon,
  IonLabel,
  IonMenuToggle,
  IonItemDivider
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
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
  standalone: true,
  imports: [
    IonMenu,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonIcon,
    IonLabel,
    IonMenuToggle,
    IonItemDivider
  ]
})
export class SidebarComponent {

  constructor(private router: Router) {
    addIcons({
      libraryOutline,
      bookmarkOutline,
      addCircleOutline,
      personOutline,
      logOutOutline
    });
  }

  navigateTo(route: string) {
    this.router.navigate([route]);
  }

  logout() {
    this.router.navigate(['/login']);
  }
}