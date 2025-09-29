
export type IKUData = {
  id: string;
  level: 'tujuan' | 'sasaran';
  parentId: string; // ID of Tujuan or Sasaran
  strategicGoal?: string; // Only for sasaran level
  indicator: string;
  unit: string;
  dataSource: string;
  formula: string;
  numeratorLabel?: string;
  denominatorLabel?: string;
  urusan: string;
  penanggungJawab: string;
  targets: { 
    year: number; 
    value: number | null;
    numerator: number | null;
    denominator: number | null;
    description: string | null;
    numeratorDescription: string | null;
    denominatorDescription: string | null;
  }[];
  achievements: { 
    year: number; 
    value: number | null;
    numerator: number | null;
    denominator: number | null;
    description: string | null;
    numeratorDescription: string | null;
    denominatorDescription: string | null;
  }[];
};

export type TujuanData = {
    id: string;
    description: string;
    urusan: string;
};

export type SasaranData = {
    id: string;
    tujuanId: string;
    description:string;
}

export interface AppSettings {
  appName: string;
  logoUrl?: string | null;
  publicPageTitle: string;
  appDescription: string;
  dinasName: string;
  runningText?: string;
  footerText: string;
}

export interface UrusanDoc {
  id: string;
  name: string;
}

export interface Bidang

    