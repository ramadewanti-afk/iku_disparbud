import type { IKUData } from './types';

export const initialIkuDataList: IKUData[] = [
  {
    id: 'iku-001',
    strategicGoal: 'Meningkatnya Kunjungan Wisatawan',
    indicator: 'Jumlah Kunjungan Wisatawan',
    unit: 'Orang',
    targets: [
      { year: 2025, value: 1000000 },
      { year: 2026, value: 1100000 },
      { year: 2027, value: 1200000 },
      { year: 2028, value: 1300000 },
      { year: 2029, value: 1500000 },
    ],
    achievements: [
      { year: 2025, value: 1050000 },
      { year: 2026, value: 1080000 },
      { year: 2027, value: null },
      { year: 2028, value: null },
      { year: 2029, value: null },
    ],
  },
  {
    id: 'iku-002',
    strategicGoal: 'Meningkatnya Lama Tinggal Wisatawan',
    indicator: 'Rata-rata Lama Tinggal Wisatawan',
    unit: 'Hari',
    targets: [
      { year: 2025, value: 1.8 },
      { year: 2026, value: 2.0 },
      { year: 2027, value: 2.2 },
      { year: 2028, value: 2.4 },
      { year: 2029, value: 2.5 },
    ],
    achievements: [
      { year: 2025, value: 1.7 },
      { year: 2026, value: 1.9 },
      { year: 2027, value: null },
      { year: 2028, value: null },
      { year: 2029, value: null },
    ],
  },
  {
    id: 'iku-003',
    strategicGoal: 'Meningkatnya Kontribusi Sektor Pariwisata',
    indicator: 'Peningkatan PAD Sektor Pariwisata',
    unit: '%',
    targets: [
      { year: 2025, value: 5 },
      { year: 2026, value: 6 },
      { year: 2027, value: 7 },
      { year: 2028, value: 8 },
      { year: 2029, value: 10 },
    ],
    achievements: [
      { year: 2025, value: 5.5 },
      { year: 2026, value: 5.8 },
      { year: 2027, value: null },
      { year: 2028, value: null },
      { year: 2029, value: null },
    ],
  },
  {
    id: 'iku-004',
    strategicGoal: 'Pengembangan Destinasi Wisata Baru',
    indicator: 'Jumlah Destinasi Wisata Baru Berstandar',
    unit: 'Destinasi',
    targets: [
      { year: 2025, value: 2 },
      { year: 2026, value: 2 },
      { year: 2027, value: 3 },
      { year: 2028, value: 3 },
      { year: 2029, value: 4 },
    ],
    achievements: [
      { year: 2025, value: 1 },
      { year: 2026, value: null },
      { year: 2027, value: null },
      { year: 2028, value: null },
      { year: 2029, value: null },
    ],
  },
];
