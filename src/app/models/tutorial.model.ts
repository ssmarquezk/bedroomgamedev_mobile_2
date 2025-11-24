export interface Tutorial {
  id: number;
  nombre: string;
  descripcion: string;
  cuerpo: string;
  imagen?: string;
  userId: number;
  createdAt: Date;
}

export interface CreateTutorialData {
  nombre: string;
  descripcion: string;
  cuerpo: string;
  imagen?: string;
}