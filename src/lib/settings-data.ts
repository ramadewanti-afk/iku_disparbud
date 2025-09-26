
import type { AppSettings } from './types';

export const initialSettings: AppSettings = {
  appName: 'IKU Visioner',
  logoUrl: null,
  publicPageTitle: 'Dashboard Publik Kinerja Strategis',
  appDescription: 'Selamat datang di dasbor publik IKU Visioner. Halaman ini menyajikan ringkasan transparan dari Indikator Kinerja Utama (IKU) dan progres capaiannya. Data yang ditampilkan di sini adalah data simulasi yang dikelola oleh administrator melalui dasbor internal.',
  dinasName: 'Dinas Pariwisata dan Kebudayaan Kabupaten Kebumen',
  runningText: 'Selamat datang di Dasbor Publik Kinerja Strategis! Data yang ditampilkan adalah hasil simulasi dan dapat diubah melalui panel admin.',
  footerText: 'Dibangun dengan Firebase Studio.',
};

export const getSettings = (): AppSettings => {
    if (typeof window !== 'undefined') {
        try {
            const storedData = localStorage.getItem('appSettings');
            if (storedData) {
                const parsedData = JSON.parse(storedData);
                // Basic validation to ensure it's an object with expected keys
                if (parsedData && typeof parsedData === 'object' && 'appName' in parsedData) {
                   return { ...initialSettings, ...parsedData };
                }
            }
        } catch (error) {
            console.error("Failed to get settings from localStorage", error);
        }
        // If nothing in localStorage, set it with initial data
        try {
            localStorage.setItem('appSettings', JSON.stringify(initialSettings));
        } catch (error) {
             console.error("Failed to set initial settings to localStorage", error);
        }
    }
    return initialSettings;
};

export const saveSettings = (settings: AppSettings) => {
    if (typeof window !== 'undefined') {
        try {
            localStorage.setItem('appSettings', JSON.stringify(settings));
        } catch (error) {
            console.error("Failed to save settings to localStorage", error);
        }
    }
};

    