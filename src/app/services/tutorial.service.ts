import { Injectable } from '@angular/core';
import { Tutorial, CreateTutorialData } from '../models/tutorial.model';
import { SqliteService } from './sqlite.service';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class TutorialService {

  constructor(
    private db: SqliteService,
    private auth: AuthService
  ) { }

  async getAllTutorials(): Promise<Tutorial[]> {
    return await this.db.getAllTutorials();
  }

  async getPublicTutorials(): Promise<Tutorial[]> {
    return await this.db.getAllTutorials();
  }

  async getMyTutorials(): Promise<Tutorial[]> {
    const currentUserId = this.auth.getCurrentUserId();
    if (!currentUserId) return [];
    return await this.db.getTutorialsByUser(currentUserId);
  }

  async getTutorialById(id: number): Promise<Tutorial | null> {
    return await this.db.getTutorialById(id);
  }

  async createTutorial(data: CreateTutorialData): Promise<{ success: boolean; message: string; tutorial?: Tutorial }> {
    const currentUser = this.auth.getCurrentUser();
    if (!currentUser) {
      return { success: false, message: 'Usuario no autenticado' };
    }

    // Validaciones
    if (!data.nombre || !data.descripcion || !data.cuerpo) {
      return { success: false, message: 'Nombre, descripción y cuerpo son obligatorios' };
    }

    if (data.nombre.length < 5) {
      return { success: false, message: 'El nombre debe tener al menos 5 caracteres' };
    }

    if (data.descripcion.length < 10) {
      return { success: false, message: 'La descripción debe tener al menos 10 caracteres' };
    }

    if (data.cuerpo.length < 20) {
      return { success: false, message: 'El cuerpo debe tener al menos 20 caracteres' };
    }

    const newTutorial = await this.db.createTutorial({
      nombre: data.nombre,
      descripcion: data.descripcion,
      cuerpo: data.cuerpo,
      imagen: data.imagen,
      userId: currentUser.id
    }, currentUser.id);

    if (newTutorial) {
      return { success: true, message: 'Tutorial creado exitosamente', tutorial: newTutorial };
    }
    return { success: false, message: 'Error al crear tutorial' };
  }

  async updateTutorial(id: number, data: Partial<CreateTutorialData>): Promise<{ success: boolean; message: string; tutorial?: Tutorial }> {
    const currentUserId = this.auth.getCurrentUserId();
    if (!currentUserId) {
      return { success: false, message: 'Usuario no autenticado' };
    }

    const tutorial = await this.db.getTutorialById(id);
    if (!tutorial) {
      return { success: false, message: 'Tutorial no encontrado' };
    }

    if (tutorial.userId !== currentUserId) {
      return { success: false, message: 'No tienes permisos para editar este tutorial' };
    }

    // Validaciones si se proporcionan los campos
    if (data.nombre && data.nombre.length < 5) {
      return { success: false, message: 'El nombre debe tener al menos 5 caracteres' };
    }

    if (data.descripcion && data.descripcion.length < 10) {
      return { success: false, message: 'La descripción debe tener al menos 10 caracteres' };
    }

    if (data.cuerpo && data.cuerpo.length < 20) {
      return { success: false, message: 'El cuerpo debe tener al menos 20 caracteres' };
    }

    const updatedTutorial = await this.db.updateTutorial(id, data);
    if (updatedTutorial) {
      return { success: true, message: 'Tutorial actualizado exitosamente', tutorial: updatedTutorial };
    }

    return { success: false, message: 'Error al actualizar tutorial' };
  }

  async deleteTutorial(id: number): Promise<{ success: boolean; message: string }> {
    console.log('TutorialService.deleteTutorial called with id:', id);
    const currentUserId = this.auth.getCurrentUserId();
    console.log('Current user ID:', currentUserId);
    
    if (!currentUserId) {
      return { success: false, message: 'Usuario no autenticado' };
    }

    const tutorial = await this.db.getTutorialById(id);
    console.log('Tutorial found:', tutorial);
    
    if (!tutorial) {
      return { success: false, message: 'Tutorial no encontrado' };
    }

    if (tutorial.userId !== currentUserId) {
      console.log('Permission denied: tutorial.userId =', tutorial.userId, 'currentUserId =', currentUserId);
      return { success: false, message: 'No tienes permisos para eliminar este tutorial' };
    }

    console.log('Attempting to delete tutorial...');
    const deleted = await this.db.deleteTutorial(id);
    console.log('Delete result:', deleted);
    
    if (deleted) {
      return { success: true, message: 'Tutorial eliminado exitosamente' };
    }

    return { success: false, message: 'Error al eliminar tutorial' };
  }

  async searchTutorials(query: string): Promise<Tutorial[]> {
    const allTutorials = await this.getAllTutorials();
    const lowercaseQuery = query.toLowerCase();
    
    return allTutorials.filter(tutorial => 
      tutorial.nombre.toLowerCase().includes(lowercaseQuery) ||
      tutorial.descripcion.toLowerCase().includes(lowercaseQuery) ||
      tutorial.cuerpo.toLowerCase().includes(lowercaseQuery)
    );
  }
}