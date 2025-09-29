
import type { IKUData, SasaranData, TujuanData } from './types';
import { db } from './firebase';
import { collection, getDocs } from 'firebase/firestore';

// This file contains the initial "seed" data for the application.
// On first run, this data can be loaded into Firestore.

export const initialTujuanData: Omit<TujuanData, 'id'>[] = [
  {
    description: 'Meningkatnya kualitas dan daya saing pariwisata',
    urusan: 'Pariwisata',
  },
  {
    description: 'Meningkatnya pelestarian dan pemajuan kebudayaan',
    urusan: 'Kebudayaan',
  }
];

export const getInitialIkuDataWithFirestoreIds = async (): Promise<Omit<IKUData, 'id'>[]> => {
    const tujuanSnapshot = await getDocs(collection(db, 'tujuan'));
    const sasaranSnapshot = await getDocs(collection(db, 'sasaran'));

    const tujuanMap = new Map(tujuanSnapshot.docs.map(doc => [doc.data().description, doc.id]));
    const sasaranMap = new Map(sasaranSnapshot.docs.map(doc => [doc.data().description, doc.id]));

    return [
      {
        level: 'tujuan',
        parentId: tujuanMap.get('Meningkatnya kualitas dan daya saing pariwisata') || 'tujuan-01',
        indicator: 'Indeks Pembangunan Kepariwisataan Nasional (IPKN)',
        unit: 'Skor',
        dataSource: 'Kemenparekraf RI',
        formula: 'Komposit dari 5 pilar (Pengembangan Destinasi, Pemasaran, Industri, Kelembagaan, dan Keberlanjutan)',
        urusan: 'Pariwisata',
        penanggungJawab: 'Bidang Destinasi Pariwisata',
        targets: [
          { year: 2025, value: 4.5, numerator: null, denominator: null, description: null },
          { year: 2026, value: 4.6, numerator: null, denominator: null, description: null },
          { year: 2027, value: 4.7, numerator: null, denominator: null, description: null },
          { year: 2028, value: 4.8, numerator: null, denominator: null, description: null },
          { year: 2029, value: 5.0, numerator: null, denominator: null, description: null },
        ],
        achievements: [
          { year: 2025, value: null, numerator: null, denominator: null, description: null },
          { year: 2026, value: null, numerator: null, denominator: null, description: null },
          { year: 2027, value: null, numerator: null, denominator: null, description: null },
          { year: 2028, value: null, numerator: null, denominator: null, description: null },
          { year: 2029, value: null, numerator: null, denominator: null, description: null },
        ],
      },
      {
        level: 'sasaran',
        parentId: sasaranMap.get('Meningkatnya Kunjungan Wisatawan') || 'sasaran-01',
        strategicGoal: 'Meningkatnya Kunjungan Wisatawan',
        indicator: 'Jumlah Kunjungan Wisatawan',
        unit: 'Orang',
        dataSource: 'Dinas Pariwisata',
        formula: 'Jumlah wisatawan domestik + Jumlah wisatawan mancanegara',
        numeratorLabel: 'Wisatawan Domestik',
        denominatorLabel: 'Wisatawan Mancanegara',
        urusan: 'Pariwisata',
        penanggungJawab: 'Bidang Pemasaran Pariwisata',
        targets: [
          { year: 2025, value: 1000000, numerator: 990000, denominator: 10000, description: null },
          { year: 2026, value: 1100000, numerator: 1080000, denominator: 20000, description: null },
          { year: 2027, value: 1200000, numerator: 1170000, denominator: 30000, description: null },
          { year: 2028, value: 1300000, numerator: 1260000, denominator: 40000, description: null },
          { year: 2029, value: 1500000, numerator: 1450000, denominator: 50000, description: null },
        ],
        achievements: [
          { year: 2025, value: null, numerator: null, denominator: null, description: null },
          { year: 2026, value: null, numerator: null, denominator: null, description: null },
          { year: 2027, value: null, numerator: null, denominator: null, description: null },
          { year: 2028, value: null, numerator: null, denominator: null, description: null },
          { year: 2029, value: null, numerator: null, denominator: null, description: null },
        ],
      },
      {
        level: 'sasaran',
        parentId: sasaranMap.get('Meningkatnya Kunjungan Wisatawan') || 'sasaran-01',
        strategicGoal: 'Meningkatnya Kunjungan Wisatawan',
        indicator: 'Rata-rata Lama Tinggal Wisatawan',
        unit: 'Hari',
        dataSource: 'Survei Wisatawan',
        formula: 'Total lama tinggal / Jumlah wisatawan',
        numeratorLabel: 'Total Lama Tinggal (Hari)',
        denominatorLabel: 'Jumlah Wisatawan',
        urusan: 'Pariwisata',
        penanggungJawab: 'Bidang Pemasaran Pariwisata',
        targets: [
          { year: 2025, value: 1.8, numerator: 1800000, denominator: 1000000, description: null },
          { year: 2026, value: 2.0, numerator: 2200000, denominator: 1100000, description: null },
          { year: 2027, value: 2.2, numerator: 2640000, denominator: 1200000, description: null },
          { year: 2028, value: 2.4, numerator: 3120000, denominator: 1300000, description: null },
          { year: 2029, value: 2.5, numerator: 3750000, denominator: 1500000, description: null },
        ],
        achievements: [
          { year: 2025, value: null, numerator: null, denominator: null, description: null },
          { year: 2026, value: null, numerator: null, denominator: null, description: null },
          { year: 2027, value: null, numerator: null, denominator: null, description: null },
          { year: 2028, value: null, numerator: null, denominator: null, description: null },
          { year: 2029, value: null, numerator: null, denominator: null, description: null },
        ],
      },
      {
        level: 'sasaran',
        parentId: sasaranMap.get('Menguatnya Pelestarian dan Kesejahteraan Pelaku Budaya') || 'sasaran-04',
        strategicGoal: 'Menguatnya Pelestarian dan Kesejahteraan Pelaku Budaya',
        indicator: 'Jumlah Sanggar Seni yang Aktif',
        unit: 'Sanggar',
        dataSource: 'Dinas Pariwisata',
        formula: 'Jumlah sanggar yang terdata dan aktif',
        urusan: 'Kebudayaan',
        penanggungJawab: 'Bidang Kebudayaan',
        targets: [
          { year: 2025, value: 50, numerator: null, denominator: null, description: null },
          { year: 2026, value: 55, numerator: null, denominator: null, description: null },
          { year: 2027, value: 60, numerator: null, denominator: null, description: null },
          { year: 2028, value: 65, numerator: null, denominator: null, description: null },
          { year: 2029, value: 70, numerator: null, denominator: null, description: null },
        ],
        achievements: [
          { year: 2025, value: null, numerator: null, denominator: null, description: null },
          { year: 2026, value: null, numerator: null, denominator: null, description: null },
          { year: 2027, value: null, numerator: null, denominator: null, description: null },
          { year: 2028, value: null, numerator: null, denominator: null, description: null },
          { year: 2029, value: null, numerator: null, denominator: null, description: null },
        ],
      },
    ];
};
