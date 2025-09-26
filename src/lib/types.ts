export type IKUData = {
  id: string;
  strategicGoal: string;
  indicator: string;
  unit: string;
  dataSource: string;
  formula: string;
  urusan: 'Pariwisata' | 'Kebudayaan';
  targets: { year: number; value: number | null }[];
  achievements: { year: number; value: number | null }[];
};

export type TujuanData = {
    id: string;
    description: string;
    indicators: string[];
};

export type SasaranData = {
    id: string;
    tujuanId: string;
    description: string;
    indicators: string[];
}
