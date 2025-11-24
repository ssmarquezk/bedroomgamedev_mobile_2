export interface User {
  id: number;
  nombreCompleto: string;
  email: string;
  password: string;
  ubicacion?: string;
  fotoPerfil?: string;
  createdAt: Date;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  nombreCompleto: string;
  email: string;
  password: string;
  ubicacion?: string;
  fotoPerfil?: string;
}