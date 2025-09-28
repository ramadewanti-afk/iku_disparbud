
import { collection, getDocs, query } from "firebase/firestore";
import { db } from "./firebase";
import type { SasaranData } from "./types";

export const initialSasaranData: SasaranData[] = [
    {
        id: 'sasaran-01',
        tujuanId: 'tujuan-01',
        description: 'Meningkatnya Kunjungan Wisatawan'
    },
    {
        id: 'sasaran-02',
        tujuanId: 'tujuan-01',
        description: 'Meningkatnya Kualitas Tata Kelola Destinasi Pariwisata'
    },
    {
        id: 'sasaran-03',
        tujuanId: 'tujuan-02',
        description: 'Meningkatnya Partisipasi Masyarakat dalam Pemajuan Kebudayaan'
    },
    {
        id: 'sasaran-04',
        tujuanId: 'tujuan-02',
        description: 'Menguatnya Pelestarian dan Kesejahteraan Pelaku Budaya'
    }
];


export const getSasaranData = async (): Promise<SasaranData[]> => {
    try {
        const q = query(collection(db, "sasaran"));
        const querySnapshot = await getDocs(q);
        if (querySnapshot.empty) {
            console.log("No sasaran data found, returning initial data.");
            return initialSasaranData; // Fallback
        }
        return querySnapshot.docs.map(doc => doc.data() as SasaranData);
    } catch (error) {
        console.error("Error fetching sasaran data from Firestore: ", error);
        return initialSasaranData; // Fallback on error
    }
};
