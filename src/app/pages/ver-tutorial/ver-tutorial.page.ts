import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonButtons, 
  IonMenuButton,
  IonButton,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonImg,
  IonBackButton
} from '@ionic/angular/standalone';
import { TutorialService } from '../../services/tutorial.service';
import { Tutorial } from '../../models/tutorial.model';
import { StorageService } from '../../services/storage.service';
import { addIcons } from 'ionicons';
import { arrowBack } from 'ionicons/icons';

@Component({
  selector: 'app-ver-tutorial',
  templateUrl: './ver-tutorial.page.html',
  styleUrls: ['./ver-tutorial.page.scss'],
  standalone: true,
  imports: [
    IonContent, 
    IonHeader, 
    IonTitle, 
    IonToolbar, 
    IonButtons, 
    IonMenuButton,
    IonButton,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonImg,
    IonBackButton,
    CommonModule
  ]
})
export class VerTutorialPage implements OnInit {
  tutorial: Tutorial | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private tutorialService: TutorialService,
    private storageService: StorageService
  ) {
    addIcons({ arrowBack });
  }

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.tutorial = await this.tutorialService.getTutorialById(parseInt(id));
    }
  }

  goBack() {
    this.router.navigate(['/tutoriales']);
  }

  async downloadTutorial() {
    if (this.tutorial) {
      await this.storageService.downloadTutorial(this.tutorial);
    }
  }
}