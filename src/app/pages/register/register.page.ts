import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { CameraService } from '../../services/camera.service';
import { 
  IonContent, 
  IonItem, 
  IonLabel, 
  IonInput, 
  IonButton, 
  IonIcon,
  IonCheckbox,
  IonImg
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  gameController, 
  mailOutline, 
  lockClosedOutline, 
  eyeOutline, 
  eyeOffOutline,
  personOutline,
  arrowBackOutline,
  locationOutline,
  cameraOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [
    IonContent, 
    IonItem, 
    IonLabel, 
    IonInput, 
    IonButton, 
    IonIcon,
    IonCheckbox,
    IonImg,
    CommonModule, 
    FormsModule
  ]
})
export class RegisterPage implements OnInit {
  fullName: string = '';
  email: string = '';
  password: string = '';
  confirmPassword: string = '';
  userLocation: string = '';
  profilePhoto: string = '';
  acceptTerms: boolean = false;
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;

  constructor(
    private router: Router,
    private navLocation: Location,
    private authService: AuthService,
    private cameraService: CameraService
  ) {
    addIcons({
      gameController,
      mailOutline,
      lockClosedOutline,
      eyeOutline,
      eyeOffOutline,
      personOutline,
      arrowBackOutline,
      locationOutline,
      cameraOutline
    });
  }

  ngOnInit() {}

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPassword() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  isFormValid(): boolean {
    return (
      this.fullName.trim() !== '' &&
      this.email.trim() !== '' &&
      this.password.length >= 6 &&
      this.password === this.confirmPassword &&
      this.acceptTerms
    );
  }

  async takePhoto() {
    const photo = await this.cameraService.takePicture();
    if (photo) {
      this.profilePhoto = photo;
    }
  }

  async onRegister() {
    if (this.isFormValid()) {
      const result = await this.authService.register({
        nombreCompleto: this.fullName,
        email: this.email,
        password: this.password,
        ubicacion: this.userLocation,
        fotoPerfil: this.profilePhoto
      });
      
      if (result.success) {
        this.router.navigate(['/tutoriales']);
      } else {
        console.error(result.message);
        // Aquí podrías mostrar un toast o alert con el error
      }
    }
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }

  goBack() {
    this.navLocation.back();
  }
}
