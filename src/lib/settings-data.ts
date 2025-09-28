
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "./firebase";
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

const settingsDocRef = doc(db, "settings", "appConfig");

export const getSettings = async (): Promise<AppSettings> => {
    try {
        const docSnap = await getDoc(settingsDocRef);
        if (docSnap.exists()) {
            // Merge with initial settings to ensure all keys are present
            return { ...initialSettings, ...docSnap.data() };
        } else {
            // If no settings exist in Firestore, create them from initialSettings
            await setDoc(settingsDocRef, initialSettings);
            return initialSettings;
        }
    } catch (error) {
        console.error("Error fetching settings from Firestore:", error);
        // Fallback to initial settings in case of an error
        return initialSettings;
    }
};

export const saveSettings = async (settings: AppSettings) => {
    try {
        await setDoc(settingsDocRef, settings);
    } catch (error) {
        console.error("Error saving settings to Firestore:", error);
        // Optionally, re-throw the error or handle it as needed
        throw error;
    }
};
