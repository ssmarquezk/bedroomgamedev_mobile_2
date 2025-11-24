import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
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
  IonButton,
  IonIcon,
  IonCard,
  IonCardContent
} from '@ionic/angular/standalone';
import { CameraService } from '../../services/camera.service';
import { GeolocationService, UserLocation } from '../../services/geolocation.service';
import { AuthService } from '../../services/auth.service';
import { addIcons } from 'ionicons';
import { camera, location } from 'ionicons/icons';

@Component({
  selector: 'app-mi-cuenta',
  templateUrl: './mi-cuenta.page.html',
  styleUrls: ['./mi-cuenta.page.scss'],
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
    IonButton,
    IonIcon,
    IonCard,
    IonCardContent,
    CommonModule, 
    FormsModule
  ]
})
export class MiCuentaPage implements OnInit {
  profile = {
    name: '',
    email: ''
  };
  profileImage: string | null = null;
  currentLocation: UserLocation | null = null;

  constructor(
    private cameraService: CameraService,
    private geolocationService: GeolocationService,
    private authService: AuthService
  ) {
    addIcons({ camera, location });
  }

  async ngOnInit() {
    await this.loadProfile();
  }

  loadProfile() {
    const currentUser = this.authService.getCurrentUser();
    if (currentUser) {
      this.profile = {
        name: currentUser.nombreCompleto,
        email: currentUser.email
      };
      this.profileImage = currentUser.fotoPerfil || null;
    }
  }

  async changeProfilePhoto() {
    const photo = await this.cameraService.takePicture();
    if (photo) {
      this.profileImage = photo;
    }
  }

  async getCurrentLocation() {
    const hasPermission = await this.geolocationService.requestPermissions();
    if (hasPermission) {
      this.currentLocation = await this.geolocationService.getCurrentPosition();
    }
  }

  async saveProfile() {
    const result = await this.authService.updateProfile({
      nombreCompleto: this.profile.name,
      email: this.profile.email,
      fotoPerfil: this.profileImage || undefined
    });

    if (result.success) {
      console.log('Perfil actualizado exitosamente');
    } else {
      console.error(result.message);
    }
  }
}
