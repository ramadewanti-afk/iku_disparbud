
import { collection, getDocs, query } from "firebase/firestore";
import { db } from "./firebase";
import { initialSasaranData } from "./data";
import type { SasaranData } from "./types";

export { initialSasaranData };

export const getSasaranData = async (): Promise<SasaranData[]> => {
    try {
        const q = query(collection(db, "sasaran"));
        const querySnapshot = await getDocs(q);
        if (querySnapshot.empty) {
            return initialSasaranData; // Fallback
        }
        return querySnapshot.docs.map(doc => doc.data() as SasaranData);
    } catch (error) {
        console.error("Error fetching sasaran data from Firestore: ", error);
        return initialSasaranData; // Fallback on error
    }
};
