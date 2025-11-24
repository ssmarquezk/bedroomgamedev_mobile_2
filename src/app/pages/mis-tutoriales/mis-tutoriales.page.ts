import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonButtons, 
  IonMenuButton,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonButton,
  IonIcon
} from '@ionic/angular/standalone';
import { TutorialService } from '../../services/tutorial.service';
import { Tutorial } from '../../models/tutorial.model';
import { StorageService } from '../../services/storage.service';
import { addIcons } from 'ionicons';
import { bookmarkOutline, trash } from 'ionicons/icons';

@Component({
  selector: 'app-mis-tutoriales',
  templateUrl: './mis-tutoriales.page.html',
  styleUrls: ['./mis-tutoriales.page.scss'],
  standalone: true,
  imports: [
    IonContent, 
    IonHeader, 
    IonTitle, 
    IonToolbar, 
    IonButtons, 
    IonMenuButton,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonButton,
    IonIcon,
    RouterLink,
    CommonModule, 
    FormsModule
  ]
})
export class MisTutorialesPage implements OnInit {
  tutorials: Tutorial[] = [];

  constructor(private tutorialService: TutorialService, private storageService: StorageService) {
    addIcons({ bookmarkOutline, trash });
  }

  async ngOnInit() {
    await this.loadTutorials();
  }

  async ionViewWillEnter() {
    await this.loadTutorials();
  }

  async loadTutorials() {
    this.tutorials = await this.tutorialService.getMyTutorials();
  }

  async deleteTutorial(id: number) {
    const result = await this.tutorialService.deleteTutorial(id);
    if (result.success) {
      await this.loadTutorials();
    } else {
      console.error(result.message);
    }
  }

  async uploadFromDevice() {
    const created = await this.storageService.uploadTutorial();
    if (created) {
      await this.loadTutorials();
    }
  }
}
