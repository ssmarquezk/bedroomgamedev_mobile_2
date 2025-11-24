import { Injectable } from '@angular/core';
import { Geolocation } from '@capacitor/geolocation';

export interface UserLocation {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

export interface NearbyUser {
  id: string;
  name: string;
  location: UserLocation;
  distance: number;
  tutorials: string[];
}

@Injectable({
  providedIn: 'root'
})
export class GeolocationService {

  constructor() { }

  async getCurrentPosition(): Promise<UserLocation | null> {
    try {
      const coordinates = await Geolocation.getCurrentPosition();
      return {
        latitude: coordinates.coords.latitude,
        longitude: coordinates.coords.longitude,
        accuracy: coordinates.coords.accuracy
      };
    } catch (error) {
      console.error('Error getting location:', error);
      return null;
    }
  }

  async requestPermissions(): Promise<boolean> {
    try {
      const permissions = await Geolocation.requestPermissions();
      return permissions.location === 'granted';
    } catch (error) {
      console.error('Error requesting location permissions:', error);
      return false;
    }
  }

  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Radio de la Tierra en km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI/180);
  }

  // Simulación de usuarios cercanos (en una app real vendría del backend)
  async getNearbyUsers(userLocation: UserLocation): Promise<NearbyUser[]> {
    const mockUsers: NearbyUser[] = [
      {
        id: '1',
        name: 'Juan Pérez',
        location: { latitude: userLocation.latitude + 0.01, longitude: userLocation.longitude + 0.01 },
        distance: 0,
        tutorials: ['Unity Básico', 'C# para Juegos']
      },
      {
        id: '2',
        name: 'María García',
        location: { latitude: userLocation.latitude - 0.005, longitude: userLocation.longitude + 0.008 },
        distance: 0,
        tutorials: ['Blender 3D', 'Animación']
      }
    ];

    return mockUsers.map(user => ({
      ...user,
      distance: this.calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        user.location.latitude,
        user.location.longitude
      )
    })).filter(user => user.distance <= 10); // Usuarios dentro de 10km
  }
}