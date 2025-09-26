import { initialTujuanData } from "./data";
import type { TujuanData } from "./types";

export const getTujuanData = (): TujuanData[] => {
    if (typeof window !== 'undefined') {
        try {
            const storedData = localStorage.getItem('tujuanData');
            if (storedData) {
                const parsedData = JSON.parse(storedData);
                if (Array.isArray(parsedData) && parsedData.length > 0) {
                    return parsedData;
                }
            }
        } catch (error) {
            console.error("Failed to get tujuan data from localStorage", error);
        }
    }
    return initialTujuanData;
};
