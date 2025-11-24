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
  IonButton,
  IonIcon,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonChip,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonLabel
} from '@ionic/angular/standalone';
import { GeolocationService, NearbyUser } from '../../services/geolocation.service';
import { TutorialService } from '../../services/tutorial.service';
import { Tutorial } from '../../models/tutorial.model';
import { addIcons } from 'ionicons';
import { location, libraryOutline } from 'ionicons/icons';

@Component({
  selector: 'app-tutoriales',
  templateUrl: './tutoriales.page.html',
  styleUrls: ['./tutoriales.page.scss'],
  standalone: true,
  imports: [
    IonContent, 
    IonHeader, 
    IonTitle, 
    IonToolbar, 
    IonButtons, 
    IonMenuButton,
    IonButton,
    IonIcon,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonChip,
    IonSearchbar,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    CommonModule, 
    FormsModule,
    RouterLink
  ]
})
export class TutorialesPage implements OnInit {
  nearbyUsers: NearbyUser[] = [];
  allTutorials: Tutorial[] = [];
  filteredTutorials: Tutorial[] = [];
  searchQuery = '';
  selectedDifficulty = 'all';

  constructor(
    private geolocationService: GeolocationService,
    private tutorialService: TutorialService
  ) {
    addIcons({ location, libraryOutline });
  }

  ngOnInit() {
    this.loadTutorials();
  }

  async ionViewWillEnter() {
    // Resetear filtros al entrar para evitar ocultar resultados previos
    this.searchQuery = '';
    this.selectedDifficulty = 'all';
    await this.loadTutorials();
  }

  async loadTutorials() {
    this.allTutorials = await this.tutorialService.getPublicTutorials();
    this.applyFilters();
  }

  onSearchChange(event: any) {
    this.searchQuery = event.detail.value;
    this.applyFilters();
  }

  onDifficultyChange(event: any) {
    this.selectedDifficulty = event.detail.value;
    this.applyFilters();
  }

  applyFilters() {
    let filtered = [...this.allTutorials];
    
    if (this.searchQuery.trim()) {
      const lowercaseQuery = this.searchQuery.toLowerCase();
      filtered = filtered.filter(tutorial => 
        tutorial.nombre.toLowerCase().includes(lowercaseQuery) ||
        tutorial.descripcion.toLowerCase().includes(lowercaseQuery)
      );
    }
    
    this.filteredTutorials = filtered;
  }

  async findNearbyUsers() {
    const hasPermission = await this.geolocationService.requestPermissions();
    if (hasPermission) {
      const currentLocation = await this.geolocationService.getCurrentPosition();
      if (currentLocation) {
        this.nearbyUsers = await this.geolocationService.getNearbyUsers(currentLocation);
      }
    }
  }
}
