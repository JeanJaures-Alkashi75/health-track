
export interface HealthRecord {
  id: string;
  date: string;
  weight: number;
  height?: number;
}

export interface HealthDocument {
  id: string;
  name: string;
  type: 'Ordonnance' | 'Analyse' | 'Carnet' | 'Autre';
  date: string;
}

export interface HealthMember {
  id: string;
  name: string;
  type: 'human' | 'animal';
  theme: string;
  records?: HealthRecord[];
  documents?: HealthDocument[]; // Nouvelle ligne
}