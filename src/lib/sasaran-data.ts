import { initialSasaranData } from "./data";
import type { SasaranData } from "./types";

export { initialSasaranData };

export const getSasaranData = (): SasaranData[] => {
    if (typeof window !== 'undefined') {
        try {
            const storedData = localStorage.getItem('sasaranData');
            if (storedData) {
                const parsedData = JSON.parse(storedData);
                if (Array.isArray(parsedData) && parsedData.length > 0) {
                    return parsedData;
                }
            }
        } catch (error) {
            console.error("Failed to get sasaran data from localStorage", error);
        }
    }
    // If nothing in localStorage, set it with initial data
    if (typeof window !== 'undefined') {
        try {
            localStorage.setItem('sasaranData', JSON.stringify(initialSasaranData));
        } catch (error) {
             console.error("Failed to set initial sasaran data to localStorage", error);
        }
    }
    return initialSasaranData;
};
