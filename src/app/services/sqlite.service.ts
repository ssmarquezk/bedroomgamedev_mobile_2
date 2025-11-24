import { Injectable } from '@angular/core';
import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';
import { Capacitor } from '@capacitor/core';
import { User } from '../models/user.model';
import { Tutorial } from '../models/tutorial.model';
import { WebStorageService } from './web-storage.service';

@Injectable({
  providedIn: 'root'
})
export class SqliteService {
  private sqlite: SQLiteConnection = new SQLiteConnection(CapacitorSQLite);
  private db: SQLiteDBConnection | null = null;
  private isDbReady = false;
  private isWeb = Capacitor.getPlatform() === 'web';

  constructor(private webStorage: WebStorageService) {
    if (!this.isWeb) {
      this.initializeDatabase();
    } else {
      this.isDbReady = true;
      console.log('Using web storage for browser');
      // Seed initial data for web storage
      this.seedData();
    }
  }

  async initializeDatabase() {
    console.log('Starting database initialization...');
    try {
      // Verificar si estamos en web
      if (Capacitor.getPlatform() === 'web') {
        console.log('Web platform detected, waiting for jeep-sqlite...');
        await this.waitForJeepSqlite();
        console.log('jeep-sqlite ready');
      }
      
      console.log('Creating database connection...');
      this.db = await this.sqlite.createConnection('bedroomgamedev', false, 'no-encryption', 1, false);
      console.log('Opening database...');
      await this.db.open();
      
      console.log('Creating tables...');
      await this.createTables();
      console.log('Seeding initial data if needed...');
      await this.seedData();
      this.isDbReady = true;
      console.log('Database initialized successfully');
    } catch (error) {
      console.error('Error initializing database:', error);
      this.isDbReady = false;
    }
  }

  private async waitForJeepSqlite(): Promise<void> {
    console.log('Waiting for jeep-sqlite custom element...');
    return new Promise((resolve, reject) => {
      let attempts = 0;
      const maxAttempts = 50;
      
      const checkElement = () => {
        if (customElements.get('jeep-sqlite')) {
          console.log('jeep-sqlite custom element is ready');
          resolve();
        } else if (attempts >= maxAttempts) {
          reject(new Error('jeep-sqlite custom element not found'));
        } else {
          attempts++;
          setTimeout(checkElement, 100);
        }
      };
      
      checkElement();
    });
  }

  private async createTables() {
    if (!this.db) {
      console.log('No database connection for creating tables');
      return;
    }

    console.log('Creating users table...');
    const createUsersTable = `
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombreCompleto TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        ubicacion TEXT,
        fotoPerfil TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `;

    console.log('Creating tutorials table...');
    const createTutorialsTable = `
      CREATE TABLE IF NOT EXISTS tutorials (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        descripcion TEXT NOT NULL,
        cuerpo TEXT NOT NULL,
        imagen TEXT,
        userId INTEGER NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE
      );
    `;

    await this.db.execute(createUsersTable);
    console.log('Users table created');
    await this.db.execute(createTutorialsTable);
    console.log('Tutorials table created');
  }

  private async seedData(): Promise<void> {
    try {
      if (this.isWeb) {
        const users = this.webStorage.getAllUsers();
        const tutorials = this.webStorage.getAllTutorials();
        if (users.length === 0) {
          const u1 = this.webStorage.createUser({
            nombreCompleto: 'Juan Pérez',
            email: 'juan@example.com',
            password: '123456',
            ubicacion: 'Santiago, CL',
            fotoPerfil: ''
          });
          const u2 = this.webStorage.createUser({
            nombreCompleto: 'María García',
            email: 'maria@example.com',
            password: '123456',
            ubicacion: 'Buenos Aires, AR',
            fotoPerfil: ''
          });
          if (tutorials.length === 0) {
            this.webStorage.createTutorial({
              nombre: 'Unity Básico',
              descripcion: 'Aprende los fundamentos de Unity.',
              cuerpo: 'Contenido de ejemplo para Unity...'
            }, u1.id);
            this.webStorage.createTutorial({
              nombre: 'C# para Juegos',
              descripcion: 'Sintaxis y patrones aplicados a juegos.',
              cuerpo: 'Contenido de ejemplo para C#...'
            }, u1.id);
            this.webStorage.createTutorial({
              nombre: 'Blender 3D',
              descripcion: 'Modelado 3D para videojuegos.',
              cuerpo: 'Contenido de ejemplo para Blender...'
            }, u2.id);
          }
        } else if (tutorials.length === 0) {
          const owner = users[0];
          this.webStorage.createTutorial({
            nombre: 'Introducción a Game Design',
            descripcion: 'Conceptos básicos de diseño de juegos.',
            cuerpo: 'Contenido de ejemplo para Game Design...'
          }, owner.id);
        }
        return;
      }

      await this.waitForDb();
      if (!this.db) return;

      const uc = await this.db.query('SELECT COUNT(*) as count FROM users');
      const usersCount = uc.values && uc.values.length ? uc.values[0].count : 0;
      const tcRes = await this.db.query('SELECT COUNT(*) as count FROM tutorials');
      const tutorialsCount = tcRes.values && tcRes.values.length ? tcRes.values[0].count : 0;

      let u1: User | null = null;
      let u2: User | null = null;
      if (usersCount === 0) {
        u1 = await this.createUser({
          nombreCompleto: 'Juan Pérez',
          email: 'juan@example.com',
          password: '123456',
          ubicacion: 'Santiago, CL',
          fotoPerfil: ''
        });
        u2 = await this.createUser({
          nombreCompleto: 'María García',
          email: 'maria@example.com',
          password: '123456',
          ubicacion: 'Buenos Aires, AR',
          fotoPerfil: ''
        });
      }

      if (tutorialsCount === 0) {
        if (!u1 || !u2) {
          const all = await this.getAllUsers();
          u1 = all[0] || null;
          u2 = all[1] || all[0] || null;
        }
        if (u1) {
          await this.createTutorial({
            nombre: 'Unity Básico',
            descripcion: 'Aprende los fundamentos de Unity.',
            cuerpo: 'Contenido de ejemplo para Unity...',
            imagen: '',
            userId: u1.id
          }, u1.id);
          await this.createTutorial({
            nombre: 'C# para Juegos',
            descripcion: 'Sintaxis y patrones aplicados a juegos.',
            cuerpo: 'Contenido de ejemplo para C#...',
            imagen: '',
            userId: u1.id
          }, u1.id);
        }
        if (u2) {
          await this.createTutorial({
            nombre: 'Blender 3D',
            descripcion: 'Modelado 3D para videojuegos.',
            cuerpo: 'Contenido de ejemplo para Blender...',
            imagen: '',
            userId: u2.id
          }, u2.id);
        }
      }
    } catch (error) {
      console.error('Error seeding data:', error);
    }
  }

  async waitForDb(): Promise<void> {
    let attempts = 0;
    const maxAttempts = 50; // 5 seconds timeout
    
    while (!this.isDbReady && attempts < maxAttempts) {
      console.log(`Waiting for DB, attempt ${attempts + 1}, isDbReady: ${this.isDbReady}`);
      await new Promise(resolve => setTimeout(resolve, 100));
      attempts++;
    }
    
    if (!this.isDbReady) {
      throw new Error('Database initialization timeout');
    }
    console.log('Database is ready');
  }

  // USERS CRUD
  async getAllUsers(): Promise<User[]> {
    if (this.isWeb) {
      return this.webStorage.getAllUsers();
    }
    
    await this.waitForDb();
    if (!this.db) return [];

    try {
      const query = 'SELECT * FROM users ORDER BY createdAt DESC';
      const result = await this.db.query(query);
      
      if (result.values) {
        return result.values.map(user => ({
          ...user,
          createdAt: new Date(user.createdAt)
        })) as User[];
      }
      return [];
    } catch (error) {
      console.error('Error getting all users:', error);
      return [];
    }
  }

  async createUser(userData: Omit<User, 'id' | 'createdAt'>): Promise<User | null> {
    console.log('SqliteService.createUser called with:', userData);
    
    if (this.isWeb) {
      console.log('Using web storage to create user');
      const newUser = this.webStorage.createUser(userData);
      console.log('User created in web storage:', newUser);
      return newUser;
    }
    
    await this.waitForDb();
    if (!this.db) {
      console.error('Database not available');
      return null;
    }

    try {
      const query = `INSERT INTO users (nombreCompleto, email, password, ubicacion, fotoPerfil) VALUES (?, ?, ?, ?, ?)`;
      const params = [userData.nombreCompleto, userData.email, userData.password, userData.ubicacion || null, userData.fotoPerfil || null];
      
      const result = await this.db.run(query, params);

      if (result.changes?.lastId) {
        return await this.getUserById(result.changes.lastId);
      }
      return null;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  async getUserById(id: number): Promise<User | null> {
    if (this.isWeb) {
      return this.webStorage.getUserById(id);
    }
    
    await this.waitForDb();
    if (!this.db) return null;

    try {
      const query = 'SELECT * FROM users WHERE id = ?';
      const result = await this.db.query(query, [id]);
      
      if (result.values && result.values.length > 0) {
        const user = result.values[0];
        return {
          ...user,
          createdAt: new Date(user.createdAt)
        } as User;
      }
      return null;
    } catch (error) {
      console.error('Error getting user by id:', error);
      return null;
    }
  }

  async getUserByEmail(email: string): Promise<User | null> {
    if (this.isWeb) {
      return this.webStorage.getUserByEmail(email);
    }
    
    await this.waitForDb();
    if (!this.db) return null;

    try {
      const query = 'SELECT * FROM users WHERE email = ?';
      const result = await this.db.query(query, [email]);
      
      if (result.values && result.values.length > 0) {
        const user = result.values[0];
        return {
          ...user,
          createdAt: new Date(user.createdAt)
        } as User;
      }
      return null;
    } catch (error) {
      console.error('Error getting user by email:', error);
      return null;
    }
  }

  async updateUser(id: number, userData: Partial<User>): Promise<User | null> {
    if (this.isWeb) {
      return this.webStorage.updateUser(id, userData);
    }
    
    await this.waitForDb();
    if (!this.db) return null;

    try {
      const fields = [];
      const values = [];
      
      if (userData.nombreCompleto) {
        fields.push('nombreCompleto = ?');
        values.push(userData.nombreCompleto);
      }
      if (userData.email) {
        fields.push('email = ?');
        values.push(userData.email);
      }
      if (userData.ubicacion !== undefined) {
        fields.push('ubicacion = ?');
        values.push(userData.ubicacion);
      }
      if (userData.fotoPerfil !== undefined) {
        fields.push('fotoPerfil = ?');
        values.push(userData.fotoPerfil);
      }

      if (fields.length === 0) return this.getUserById(id);

      values.push(id);
      const query = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
      
      await this.db.run(query, values);
      return this.getUserById(id);
    } catch (error) {
      console.error('Error updating user:', error);
      return null;
    }
  }

  async deleteUser(id: number): Promise<boolean> {
    if (this.isWeb) {
      const users = this.webStorage.getAllUsers();
      const index = users.findIndex(user => user.id === id);
      if (index !== -1) {
        users.splice(index, 1);
        localStorage.setItem('bedroomgamedev_users', JSON.stringify(users));
        return true;
      }
      return false;
    }
    
    await this.waitForDb();
    if (!this.db) return false;

    try {
      const query = 'DELETE FROM users WHERE id = ?';
      const result = await this.db.run(query, [id]);
      return (result.changes?.changes || 0) > 0;
    } catch (error) {
      console.error('Error deleting user:', error);
      return false;
    }
  }

  // TUTORIALS CRUD
  async createTutorial(tutorialData: Omit<Tutorial, 'id' | 'createdAt'>, userId: number): Promise<Tutorial | null> {
    if (this.isWeb) {
      console.log('Using web storage to create tutorial');
      const newTutorial = this.webStorage.createTutorial(tutorialData, userId);
      console.log('Tutorial created in web storage:', newTutorial);
      return newTutorial;
    }
    
    await this.waitForDb();
    if (!this.db) return null;

    try {
      const query = `
        INSERT INTO tutorials (nombre, descripcion, cuerpo, imagen, userId)
        VALUES (?, ?, ?, ?, ?)
      `;
      const result = await this.db.run(query, [
        tutorialData.nombre,
        tutorialData.descripcion,
        tutorialData.cuerpo,
        tutorialData.imagen || null,
        userId
      ]);

      if (result.changes?.lastId) {
        return this.getTutorialById(result.changes.lastId);
      }
      return null;
    } catch (error) {
      console.error('Error creating tutorial:', error);
      return null;
    }
  }

  async getTutorialById(id: number): Promise<Tutorial | null> {
    if (this.isWeb) {
      return this.webStorage.getTutorialById(id);
    }
    
    await this.waitForDb();
    if (!this.db) return null;

    try {
      const query = 'SELECT * FROM tutorials WHERE id = ?';
      const result = await this.db.query(query, [id]);
      
      if (result.values && result.values.length > 0) {
        const tutorial = result.values[0];
        return {
          ...tutorial,
          createdAt: new Date(tutorial.createdAt)
        } as Tutorial;
      }
      return null;
    } catch (error) {
      console.error('Error getting tutorial by id:', error);
      return null;
    }
  }

  public async getAllTutorials(): Promise<Tutorial[]> {
    if (this.isWeb) {
      return this.webStorage.getAllTutorials();
    }
    
    await this.waitForDb();
    if (!this.db) return [];

    try {
      const query = 'SELECT * FROM tutorials ORDER BY createdAt DESC';
      const result = await this.db.query(query);
      
      if (result.values) {
        return result.values.map(tutorial => ({
          ...tutorial,
          createdAt: new Date(tutorial.createdAt)
        })) as Tutorial[];
      }
      return [];
    } catch (error) {
      console.error('Error getting all tutorials:', error);
      return [];
    }
  }

  async getTutorialsByUser(userId: number): Promise<Tutorial[]> {
    if (this.isWeb) {
      return this.webStorage.getTutorialsByUser(userId);
    }
    
    await this.waitForDb();
    if (!this.db) return [];

    try {
      const query = 'SELECT * FROM tutorials WHERE userId = ? ORDER BY createdAt DESC';
      const result = await this.db.query(query, [userId]);
      
      if (result.values) {
        return result.values.map(tutorial => ({
          ...tutorial,
          createdAt: new Date(tutorial.createdAt)
        })) as Tutorial[];
      }
      return [];
    } catch (error) {
      console.error('Error getting tutorials by user:', error);
      return [];
    }
  }

  async updateTutorial(id: number, tutorialData: Partial<Tutorial>): Promise<Tutorial | null> {
    if (this.isWeb) {
      return this.webStorage.updateTutorial(id, tutorialData);
    }
    
    await this.waitForDb();
    if (!this.db) return null;

    try {
      const fields = [];
      const values = [];
      
      if (tutorialData.nombre) {
        fields.push('nombre = ?');
        values.push(tutorialData.nombre);
      }
      if (tutorialData.descripcion) {
        fields.push('descripcion = ?');
        values.push(tutorialData.descripcion);
      }
      if (tutorialData.cuerpo) {
        fields.push('cuerpo = ?');
        values.push(tutorialData.cuerpo);
      }
      if (tutorialData.imagen !== undefined) {
        fields.push('imagen = ?');
        values.push(tutorialData.imagen);
      }

      if (fields.length === 0) return this.getTutorialById(id);

      values.push(id);
      const query = `UPDATE tutorials SET ${fields.join(', ')} WHERE id = ?`;
      
      await this.db.run(query, values);
      return this.getTutorialById(id);
    } catch (error) {
      console.error('Error updating tutorial:', error);
      return null;
    }
  }

  async deleteTutorial(id: number): Promise<boolean> {
    if (this.isWeb) {
      return this.webStorage.deleteTutorial(id);
    }
    
    await this.waitForDb();
    if (!this.db) return false;

    try {
      const query = 'DELETE FROM tutorials WHERE id = ?';
      const result = await this.db.run(query, [id]);
      return (result.changes?.changes || 0) > 0;
    } catch (error) {
      console.error('Error deleting tutorial:', error);
      return false;
    }
  }
}