
import { collection, getDocs } from "firebase/firestore";
import { db } from "./firebase";

export const initialUrusanList: string[] = ["Pariwisata", "Kebudayaan"];

// This function now fetches from Firestore but can be used as a fallback or for other components
export const getUrusanList = async (): Promise<string[]> => {
    try {
        const querySnapshot = await getDocs(collection(db, "urusan"));
        if (querySnapshot.empty) {
            console.log("No urusan found in Firestore, returning initial list.");
            return initialUrusanList;
        }
        const list = querySnapshot.docs.map(doc => doc.data().name as string);
        return list;
    } catch (error) {
        console.error("Error fetching urusan list from Firestore: ", error);
        // Fallback to initial list in case of error
        return initialUrusanList;
    }
};
