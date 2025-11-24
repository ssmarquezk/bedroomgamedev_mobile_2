import { Injectable } from '@angular/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Tutorial } from '../models/tutorial.model';
import { SqliteService } from './sqlite.service';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  constructor(private db: SqliteService, private auth: AuthService) {}

  async downloadTutorial(tutorial: Tutorial): Promise<boolean> {
    try {
      const fileName = `tutorial_${tutorial.id}.json`;
      const data = JSON.stringify(tutorial, null, 2);

      await Filesystem.writeFile({
        path: fileName,
        data: data,
        directory: Directory.Documents,
        encoding: Encoding.UTF8
      });

      console.log('Tutorial downloaded successfully');
      return true;
    } catch (error) {
      console.error('Error downloading tutorial:', error);
      return false;
    }
  }

  async uploadTutorial(fileName?: string): Promise<Tutorial | null> {
    try {
      const currentUser = this.auth.getCurrentUser();
      if (!currentUser) {
        console.error('No hay usuario autenticado para importar el tutorial');
        return null;
      }

      const dir = await Filesystem.readdir({
        path: '',
        directory: Directory.Documents
      });

      const candidates = dir.files
        .filter((f: any) => f.name.startsWith('tutorial_') && f.name.endsWith('.json'))
        .map((f: any) => f.name);

      if (candidates.length === 0) {
        console.warn('No se encontraron archivos de tutorial descargados en Documents');
        return null;
      }

      const target = fileName && candidates.includes(fileName) ? fileName : candidates[0];

      const content = await Filesystem.readFile({
        path: target,
        directory: Directory.Documents,
        encoding: Encoding.UTF8
      });

      const data = JSON.parse(content.data as string);
      const nombre: string = data.nombre || '';
      const descripcion: string = data.descripcion || '';
      const cuerpo: string = data.cuerpo || '';
      const imagen: string = data.imagen || '';

      if (!nombre || !descripcion || !cuerpo) {
        console.error('Archivo de tutorial inválido: faltan campos requeridos');
        return null;
      }

      const created = await this.db.createTutorial({
        nombre,
        descripcion,
        cuerpo,
        imagen,
        userId: currentUser.id
      }, currentUser.id);

      return created;
    } catch (error) {
      console.error('Error uploading tutorial:', error);
      return null;
    }
  }

  async getDownloadedTutorials(): Promise<Tutorial[]> {
    try {
      const files = await Filesystem.readdir({
        path: '',
        directory: Directory.Documents
      });

      const tutorials: Tutorial[] = [];
      
      for (const file of files.files) {
        if (file.name.startsWith('tutorial_') && file.name.endsWith('.json')) {
          try {
            const content = await Filesystem.readFile({
              path: file.name,
              directory: Directory.Documents,
              encoding: Encoding.UTF8
            });
            
            const tutorial = JSON.parse(content.data as string);
            tutorials.push(tutorial);
          } catch (error) {
            console.error('Error reading tutorial file:', error);
          }
        }
      }

      return tutorials;
    } catch (error) {
      console.error('Error getting downloaded tutorials:', error);
      return [];
    }
  }
}