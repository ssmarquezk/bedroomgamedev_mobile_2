import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonButton,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonModal,
  IonItem,
  IonInput,
  IonTextarea,
  IonSelect,
  IonSelectOption,
  IonIcon
} from '@ionic/angular/standalone';
import { RouterLink } from '@angular/router';
import { SqliteService } from '../../services/sqlite.service';
import { User } from '../../models/user.model';
import { Tutorial } from '../../models/tutorial.model';
import { addIcons } from 'ionicons';
import { add, create, trash, close, home } from 'ionicons/icons';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.page.html',
  styleUrls: ['./admin.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonButton,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonModal,
    IonItem,
    IonInput,
    IonTextarea,
    IonSelect,
    IonSelectOption,
    IonIcon,
    RouterLink,
    CommonModule,
    FormsModule
  ]
})
export class AdminPage implements OnInit {
  selectedTab = 'users';
  users: User[] = [];
  tutorials: Tutorial[] = [];
  
  // Modales
  isUserModalOpen = false;
  isTutorialModalOpen = false;
  
  // Formularios
  userForm = { nombreCompleto: '', email: '', password: '', ubicacion: '', fotoPerfil: '' };
  tutorialForm = { nombre: '', descripcion: '', cuerpo: '', userId: 0 };
  
  // Edición
  editingUser: User | null = null;
  editingTutorial: Tutorial | null = null;

  constructor(private sqliteService: SqliteService) {
    addIcons({ add, create, trash, close, home });
  }

  async ngOnInit() {
    await this.loadData();
  }

  async loadData() {
    console.log('Loading data...');
    this.users = await this.sqliteService.getAllUsers();
    this.tutorials = await this.sqliteService.getAllTutorials();
    console.log('Users loaded:', this.users.length);
    console.log('Tutorials loaded:', this.tutorials.length);
  }

  onTabChange(event: any) {
    this.selectedTab = event.detail.value;
  }

  // CRUD Usuarios
  openUserModal() {
    console.log('Opening user modal');
    this.editingUser = null;
    this.userForm = { nombreCompleto: '', email: '', password: '', ubicacion: '', fotoPerfil: '' };
    this.isUserModalOpen = true;
  }

  editUser(user: User) {
    this.editingUser = user;
    this.userForm = {
      nombreCompleto: user.nombreCompleto,
      email: user.email,
      password: '',
      ubicacion: user.ubicacion || '',
      fotoPerfil: user.fotoPerfil || ''
    };
    this.isUserModalOpen = true;
  }

  async saveUser() {
    console.log('saveUser called', this.userForm);
    
    if (!this.userForm.nombreCompleto || !this.userForm.email || !this.userForm.password) {
      alert('Todos los campos son obligatorios');
      return;
    }
    
    try {
      if (this.editingUser) {
        console.log('Updating user:', this.editingUser.id);
        await this.sqliteService.updateUser(this.editingUser.id, this.userForm);
      } else {
        console.log('Creating new user');
        const result = await this.sqliteService.createUser(this.userForm);
        console.log('User created result:', result);
      }
      console.log('Closing modal and reloading data');
      this.closeUserModal();
      await this.loadData();
      console.log('User saved successfully');
    } catch (error) {
      console.error('Error saving user:', error);
      alert('Error al guardar usuario: ' + error);
    }
  }

  async deleteUser(id: number) {
    if (confirm('¿Estás seguro de eliminar este usuario?')) {
      await this.sqliteService.deleteUser(id);
      await this.loadData();
    }
  }

  closeUserModal() {
    console.log('Closing user modal');
    this.isUserModalOpen = false;
    this.editingUser = null;
  }

  // CRUD Tutoriales
  openTutorialModal() {
    console.log('Opening tutorial modal');
    this.editingTutorial = null;
    this.tutorialForm = { nombre: '', descripcion: '', cuerpo: '', userId: 0 };
    this.isTutorialModalOpen = true;
  }

  editTutorial(tutorial: Tutorial) {
    this.editingTutorial = tutorial;
    this.tutorialForm = {
      nombre: tutorial.nombre,
      descripcion: tutorial.descripcion,
      cuerpo: tutorial.cuerpo,
      userId: tutorial.userId
    };
    this.isTutorialModalOpen = true;
  }

  async saveTutorial() {
    console.log('saveTutorial called', this.tutorialForm);
    
    if (!this.tutorialForm.nombre || !this.tutorialForm.descripcion || !this.tutorialForm.cuerpo || !this.tutorialForm.userId) {
      alert('Todos los campos son obligatorios');
      return;
    }
    
    try {
      if (this.editingTutorial) {
        console.log('Updating tutorial:', this.editingTutorial.id);
        await this.sqliteService.updateTutorial(this.editingTutorial.id, this.tutorialForm);
      } else {
        console.log('Creating new tutorial');
        const result = await this.sqliteService.createTutorial(this.tutorialForm, this.tutorialForm.userId);
        console.log('Tutorial created:', result);
      }
      this.closeTutorialModal();
      await this.loadData();
      console.log('Tutorial saved successfully');
    } catch (error) {
      console.error('Error saving tutorial:', error);
      alert('Error al guardar tutorial: ' + error);
    }
  }

  async deleteTutorial(id: number) {
    if (confirm('¿Estás seguro de eliminar este tutorial?')) {
      await this.sqliteService.deleteTutorial(id);
      await this.loadData();
    }
  }

  closeTutorialModal() {
    console.log('Closing tutorial modal');
    this.isTutorialModalOpen = false;
    this.editingTutorial = null;
  }
}