
export const initialUrusanList: string[] = ["Pariwisata", "Kebudayaan"];

export const getUrusanList = (): string[] => {
    if (typeof window !== 'undefined') {
        try {
            const storedData = localStorage.getItem('urusanList');
            if (storedData) {
                const parsedData = JSON.parse(storedData);
                if (Array.isArray(parsedData) && parsedData.length > 0) {
                    return parsedData;
                }
            }
        } catch (error) {
            console.error("Failed to get urusan list from localStorage", error);
        }
    }
    return initialUrusanList;
};
