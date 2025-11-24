import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonButtons, 
  IonMenuButton,
  IonItem,
  IonLabel,
  IonInput,
  IonTextarea,
  IonButton
} from '@ionic/angular/standalone';
import { TutorialService } from '../../services/tutorial.service';
import { CreateTutorialData } from '../../models/tutorial.model';

@Component({
  selector: 'app-crear-tutorial',
  templateUrl: './crear-tutorial.page.html',
  styleUrls: ['./crear-tutorial.page.scss'],
  standalone: true,
  imports: [
    IonContent, 
    IonHeader, 
    IonTitle, 
    IonToolbar, 
    IonButtons, 
    IonMenuButton,
    IonItem,
    IonLabel,
    IonInput,
    IonTextarea,
    IonButton,
    CommonModule, 
    FormsModule
  ]
})
export class CrearTutorialPage implements OnInit {
  tutorial: CreateTutorialData = {
    nombre: '',
    descripcion: '',
    cuerpo: ''
  };

  constructor(
    private tutorialService: TutorialService,
    private router: Router
  ) { }

  ngOnInit() {
  }

  isFormValid(): boolean {
    return this.tutorial.nombre.trim() !== '' && 
           this.tutorial.descripcion.trim() !== '' && 
           this.tutorial.cuerpo.trim() !== '';
  }

  async saveTutorial() {
    if (this.isFormValid()) {
      const result = await this.tutorialService.createTutorial(this.tutorial);
      
      if (result.success) {
        this.router.navigate(['/mis-tutoriales']);
      } else {
        console.error(result.message);
      }
    }
  }
}
