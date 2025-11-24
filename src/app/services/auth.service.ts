import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { User, LoginCredentials, RegisterData } from '../models/user.model';
import { SqliteService } from './sqlite.service';
import { Preferences } from '@capacitor/preferences';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private db: SqliteService) {
    this.loadCurrentUser();
  }

  async loadCurrentUser() {
    const { value } = await Preferences.get({ key: 'currentUserId' });
    if (value) {
      const user = await this.db.getUserById(parseInt(value));
      if (user) {
        this.currentUserSubject.next(user);
      }
    }
  }

  async login(credentials: LoginCredentials): Promise<{ success: boolean; message: string; user?: User }> {
    console.log('AuthService.login called with:', credentials.email);
    const user = await this.db.getUserByEmail(credentials.email);
    console.log('User found:', user);
    
    if (!user) {
      console.log('User not found for email:', credentials.email);
      return { success: false, message: 'Usuario no encontrado' };
    }

    if (user.password !== credentials.password) {
      console.log('Password mismatch');
      return { success: false, message: 'Contraseña incorrecta' };
    }

    console.log('Login successful');
    await Preferences.set({ key: 'currentUserId', value: user.id.toString() });
    this.currentUserSubject.next(user);
    
    return { success: true, message: 'Login exitoso', user };
  }

  async register(data: RegisterData): Promise<{ success: boolean; message: string; user?: User }> {
    // Validaciones
    if (!data.email || !data.password || !data.nombreCompleto) {
      return { success: false, message: 'Todos los campos son obligatorios' };
    }

    if (data.password.length < 6) {
      return { success: false, message: 'La contraseña debe tener al menos 6 caracteres' };
    }

    if (!this.isValidEmail(data.email)) {
      return { success: false, message: 'Email inválido' };
    }

    // Verificar si el usuario ya existe
    const existingUser = await this.db.getUserByEmail(data.email);
    if (existingUser) {
      return { success: false, message: 'El email ya está registrado' };
    }

    // Crear usuario
    const newUser = await this.db.createUser({
      nombreCompleto: data.nombreCompleto,
      email: data.email,
      password: data.password,
      ubicacion: data.ubicacion,
      fotoPerfil: data.fotoPerfil
    });

    if (!newUser) {
      return { success: false, message: 'Error al crear usuario' };
    }

    await Preferences.set({ key: 'currentUserId', value: newUser.id.toString() });
    this.currentUserSubject.next(newUser);

    return { success: true, message: 'Registro exitoso', user: newUser };
  }

  async logout(): Promise<void> {
    await Preferences.remove({ key: 'currentUserId' });
    this.currentUserSubject.next(null);
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  getCurrentUserId(): number | null {
    return this.currentUserSubject.value?.id || null;
  }

  isAuthenticated(): boolean {
    return this.currentUserSubject.value !== null;
  }

  async updateProfile(userData: Partial<User>): Promise<{ success: boolean; message: string; user?: User }> {
    const currentUser = this.getCurrentUser();
    if (!currentUser) {
      return { success: false, message: 'Usuario no autenticado' };
    }

    const updatedUser = await this.db.updateUser(currentUser.id, userData);
    if (updatedUser) {
      this.currentUserSubject.next(updatedUser);
      return { success: true, message: 'Perfil actualizado', user: updatedUser };
    }

    return { success: false, message: 'Error al actualizar perfil' };
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}