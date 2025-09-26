import type { IKUData, SasaranData, TujuanData } from './types';

export const initialTujuanData: TujuanData[] = [
  {
    id: 'tujuan-01',
    description: 'Meningkatnya kualitas dan daya saing pariwisata',
    urusan: 'Pariwisata',
    indicators: [
      'Indeks Pembangunan Kepariwisataan Nasional (IPKN)',
      'Kontribusi PDRB Sektor Pariwisata',
      'Nilai investasi pariwisata'
    ]
  },
  {
    id: 'tujuan-02',
    description: 'Meningkatnya pelestarian dan pemajuan kebudayaan',
    urusan: 'Kebudayaan',
    indicators: [
      'Indeks Pembangunan Kebudayaan (IPK)',
      'Capaian Pelestarian Cagar Budaya dan Objek Diduga Cagar Budaya (ODCB) peringkat Kabupaten/Kota',
    ]
  }
];

export const sasaranData: SasaranData[] = [
    {
        id: 'sasaran-01',
        tujuanId: 'tujuan-01', // Pariwisata
        description: 'Meningkatnya Kunjungan Wisatawan',
        indicators: ['Jumlah wisatawan']
    },
    {
        id: 'sasaran-02',
        tujuanId: 'tujuan-01', // Pariwisata
        description: 'Meningkatnya kualitas tata kelola destinasi pariwisata',
        indicators: ['Jumlah destinasi wisata yang dikelola sesuai standar']
    },
    {
        id: 'sasaran-03',
        tujuanId: 'tujuan-01', // Pariwisata
        description: 'Meningkatnya kualitas dan kuantitas ekonomi kreatif',
        indicators: ['Jumlah pelaku ekonomi kreatif yang difasilitasi', 'Peningkatan nilai tambah subsektor ekonomi kreatif unggulan']
    },
     {
        id: 'sasaran-04',
        tujuanId: 'tujuan-02', // Kebudayaan
        description: 'Menguatnya Pelestarian dan Kesejahteraan Pelaku Budaya',
        indicators: ['Jumlah upaya pelindungan, pengembangan, pemanfaatan, dan pembinaan Objek Pemajuan Kebudayaan (OPK)', 'Jumlah pelaku budaya yang difasilitasi']
    },
];


export const initialIkuDataList: IKUData[] = [
  {
    id: 'iku-t-001',
    level: 'tujuan',
    parentId: 'tujuan-01',
    indicator: 'Indeks Pembangunan Kepariwisataan Nasional (IPKN)',
    unit: 'Skor',
    dataSource: 'Kemenparekraf RI',
    formula: 'Komposit dari 5 pilar (Pengembangan Destinasi, Pemasaran, Industri, Kelembagaan, dan Keberlanjutan)',
    urusan: 'Pariwisata',
    penanggungJawab: 'Bidang Destinasi Pariwisata',
    targets: [
      { year: 2025, value: 4.5 },
      { year: 2026, value: 4.6 },
      { year: 2027, value: 4.7 },
      { year: 2028, value: 4.8 },
      { year: 2029, value: 5.0 },
    ],
    achievements: [
      { year: 2025, value: 4.55 },
      { year: 2026, value: null },
      { year: 2027, value: null },
      { year: 2028, value: null },
      { year: 2029, value: null },
    ],
  },
  {
    id: 'iku-001',
    level: 'sasaran',
    parentId: 'sasaran-01',
    strategicGoal: 'Meningkatnya Kunjungan Wisatawan',
    indicator: 'Jumlah Kunjungan Wisatawan',
    unit: 'Orang',
    dataSource: 'Dinas Pariwisata',
    formula: 'Jumlah wisatawan domestik + Jumlah wisatawan mancanegara',
    urusan: 'Pariwisata',
    penanggungJawab: 'Bidang Pemasaran Pariwisata',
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
    level: 'sasaran',
    parentId: 'sasaran-01',
    strategicGoal: 'Meningkatnya Kunjungan Wisatawan',
    indicator: 'Rata-rata Lama Tinggal Wisatawan',
    unit: 'Hari',
    dataSource: 'Survei Wisatawan',
    formula: 'Total lama tinggal / Jumlah wisatawan',
    urusan: 'Pariwisata',
    penanggungJawab: 'Bidang Pemasaran Pariwisata',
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
    level: 'sasaran',
    parentId: 'sasaran-01',
    strategicGoal: 'Meningkatnya Kunjungan Wisatawan',
    indicator: 'Peningkatan PAD Sektor Pariwisata',
    unit: '%',
    dataSource: 'BPKAD',
    formula: '(PAD tahun N - PAD tahun N-1) / PAD tahun N-1 * 100',
    urusan: 'Pariwisata',
    penanggungJawab: 'Sekretariat',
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
    level: 'sasaran',
    parentId: 'sasaran-04',
    strategicGoal: 'Menguatnya Pelestarian dan Kesejahteraan Pelaku Budaya',
    indicator: 'Jumlah Sanggar Seni yang Aktif',
    unit: 'Sanggar',
    dataSource: 'Dinas Pariwisata',
    formula: 'Jumlah sanggar yang terdata dan aktif',
    urusan: 'Kebudayaan',
    penanggungJawab: 'Bidang Kebudayaan',
    targets: [
      { year: 2025, value: 50 },
      { year: 2026, value: 55 },
      { year: 2027, value: 60 },
      { year: 2028, value: 65 },
      { year: 2029, value: 70 },
    ],
    achievements: [
      { year: 2025, value: 51 },
      { year: 2026, value: null },
      { year: 2027, value: null },
      { year: 2028, value: null },
      { year: 2029, value: null },
    ],
  },
];
