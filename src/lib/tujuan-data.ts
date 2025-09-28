
import { collection, getDocs, query } from "firebase/firestore";
import { db } from "./firebase";
import type { TujuanData } from "./types";
import { initialTujuanData } from "./data";


export const getTujuanData = async (): Promise<TujuanData[]> => {
    try {
        const q = query(collection(db, "tujuan"));
        const querySnapshot = await getDocs(q);
        if (querySnapshot.empty) {
            return initialTujuanData; // Fallback to initial data if collection is empty
        }
        return querySnapshot.docs.map(doc => doc.data() as TujuanData);
    } catch (error) {
        console.error("Error fetching tujuan data from Firestore: ", error);
        return initialTujuanData; // Fallback on error
    }
};
