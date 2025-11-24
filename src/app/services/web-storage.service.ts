import { Injectable } from '@angular/core';
import { User } from '../models/user.model';
import { Tutorial } from '../models/tutorial.model';

@Injectable({
  providedIn: 'root'
})
export class WebStorageService {
  private readonly USERS_KEY = 'bedroomgamedev_users';
  private readonly TUTORIALS_KEY = 'bedroomgamedev_tutorials';

  private ensureUniqueById<T extends { id: number }>(key: string, list: T[]): T[] {
    const map = new Map<number, T>();
    for (const item of list) {
      if (!map.has(item.id)) {
        map.set(item.id, item);
      }
    }
    const unique = Array.from(map.values());
    if (unique.length !== list.length) {
      localStorage.setItem(key, JSON.stringify(unique));
    }
    return unique;
  }

  private generateUniqueId(existing: number[]): number {
    let id: number;
    do {
      id = Date.now() + Math.floor(Math.random() * 1_000_000);
    } while (existing.includes(id));
    return id;
  }

  // USERS
  getAllUsers(): User[] {
    const users = localStorage.getItem(this.USERS_KEY);
    const list: User[] = users ? JSON.parse(users) : [];
    return this.ensureUniqueById<User>(this.USERS_KEY, list);
  }

  createUser(userData: Omit<User, 'id' | 'createdAt'>): User {
    const users = this.getAllUsers();
    const newUser: User = {
      ...userData,
      id: this.generateUniqueId(users.map(u => u.id)),
      createdAt: new Date()
    };
    users.push(newUser);
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    return newUser;
  }

  getUserById(id: number): User | null {
    const users = this.getAllUsers();
    return users.find(user => user.id === id) || null;
  }

  getUserByEmail(email: string): User | null {
    const users = this.getAllUsers();
    return users.find(user => user.email === email) || null;
  }

  updateUser(id: number, userData: Partial<User>): User | null {
    const users = this.getAllUsers();
    const index = users.findIndex(user => user.id === id);
    if (index !== -1) {
      users[index] = { ...users[index], ...userData };
      localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
      return users[index];
    }
    return null;
  }

  // TUTORIALS
  getAllTutorials(): Tutorial[] {
    const tutorials = localStorage.getItem(this.TUTORIALS_KEY);
    const list: Tutorial[] = tutorials ? JSON.parse(tutorials) : [];
    return this.ensureUniqueById<Tutorial>(this.TUTORIALS_KEY, list);
  }

  createTutorial(tutorialData: Omit<Tutorial, 'id' | 'createdAt' | 'userId'>, userId: number): Tutorial {
    const tutorials = this.getAllTutorials();
    const newTutorial: Tutorial = {
      ...tutorialData,
      id: this.generateUniqueId(tutorials.map(t => t.id)),
      userId,
      createdAt: new Date()
    };
    tutorials.push(newTutorial);
    localStorage.setItem(this.TUTORIALS_KEY, JSON.stringify(tutorials));
    return newTutorial;
  }

  getTutorialById(id: number): Tutorial | null {
    const tutorials = this.getAllTutorials();
    return tutorials.find(tutorial => tutorial.id === id) || null;
  }

  getTutorialsByUser(userId: number): Tutorial[] {
    const tutorials = this.getAllTutorials();
    return tutorials.filter(tutorial => tutorial.userId === userId);
  }

  updateTutorial(id: number, tutorialData: Partial<Tutorial>): Tutorial | null {
    const tutorials = this.getAllTutorials();
    const index = tutorials.findIndex(tutorial => tutorial.id === id);
    if (index !== -1) {
      tutorials[index] = { ...tutorials[index], ...tutorialData };
      localStorage.setItem(this.TUTORIALS_KEY, JSON.stringify(tutorials));
      return tutorials[index];
    }
    return null;
  }

  deleteTutorial(id: number): boolean {
    const tutorials = this.getAllTutorials();
    const index = tutorials.findIndex(tutorial => tutorial.id === id);
    if (index !== -1) {
      tutorials.splice(index, 1);
      localStorage.setItem(this.TUTORIALS_KEY, JSON.stringify(tutorials));
      return true;
    }
    return false;
  }
}