
export const initialBidangList: string[] = [
    "Sekretariat",
    "Bidang Destinasi Pariwisata",
    "Bidang Pemasaran Pariwisata",
    "Bidang Ekonomi Kreatif",
    "Bidang Kebudayaan",
];

export const getBidangList = (): string[] => {
    if (typeof window !== 'undefined') {
        try {
            const storedData = localStorage.getItem('bidangList');
            if (storedData) {
                const parsedData = JSON.parse(storedData);
                if (Array.isArray(parsedData) && parsedData.length > 0) {
                    return parsedData;
                }
            }
        } catch (error) {
            console.error("Failed to get bidang list from localStorage", error);
        }
    }
     if (typeof window !== 'undefined') {
        try {
            localStorage.setItem('bidangList', JSON.stringify(initialBidangList));
        } catch (error) {
             console.error("Failed to set initial bidang data to localStorage", error);
        }
    }
    return initialBidangList;
};
