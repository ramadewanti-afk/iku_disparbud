
import { collection, getDocs } from "firebase/firestore";
import { db } from "./firebase";

export const initialBidangList: string[] = [
    "Sekretariat",
    "Bidang Destinasi Pariwisata",
    "Bidang Pemasaran Pariwisata",
    "Bidang Ekonomi Kreatif",
    "Bidang Kebudayaan",
];

// This function now fetches from Firestore but can be used as a fallback or for other components
export const getBidangList = async (): Promise<string[]> => {
    try {
        const querySnapshot = await getDocs(collection(db, "bidang"));
        if (querySnapshot.empty) {
            console.log("No bidang found in Firestore, returning initial list.");
            return initialBidangList;
        }
        const list = querySnapshot.docs.map(doc => doc.data().name as string);
        return list;
    } catch (error) {
        console.error("Error fetching bidang list from Firestore: ", error);
        // Fallback to initial list in case of error
        return initialBidangList;
    }
};

    