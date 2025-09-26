export type IKUData = {
  id: string;
  level: 'tujuan' | 'sasaran';
  parentId: string; // ID of Tujuan or Sasaran
  strategicGoal?: string; // Only for sasaran level
  indicator: string;
  unit: string;
  dataSource: string;
  formula: string;
  urusan: string;
  penanggungJawab: string;
  targets: { year: number; value: number | null }[];
  achievements: { year: number; value: number | null }[];
};

export type TujuanData = {
    id: string;
    description: string;
    indicators: string[];
    urusan: 'Pariwisata' | 'Kebudayaan';
};

export type SasaranData = {
    id: string;
    tujuanId: string;
    description:string;
    indicators: string[];
}

    