import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { sasaranData, tujuanData } from "@/lib/data";

const getTujuanDescription = (tujuanId: string) => {
    const tujuan = tujuanData.find(t => t.id === tujuanId);
    return tujuan ? tujuan.description : "Tujuan tidak ditemukan";
}

export default function SasaranPage() {
    return (
        <div className="flex flex-col h-full">
            <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-8">
                <h1 className="text-2xl font-bold font-headline">Sasaran</h1>
            </header>
            <main className="flex-1 p-4 md:p-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Sasaran Strategis Dinas Pariwisata dan Kebudayaan</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-1/3">Tujuan</TableHead>
                                    <TableHead className="w-1/3">Sasaran</TableHead>
                                    <TableHead>Indikator Kinerja Sasaran (IKS)</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {sasaranData.map((sasaran) => (
                                    <TableRow key={sasaran.id}>
                                        <TableCell className="font-medium align-top">{getTujuanDescription(sasaran.tujuanId)}</TableCell>
                                        <TableCell className="align-top">{sasaran.description}</TableCell>
                                        <TableCell className="align-top">
                                            <ul className="list-disc pl-5 space-y-1">
                                                {sasaran.indicators.map((indicator, index) => (
                                                    <li key={index}>{indicator}</li>
                                                ))}
                                            </ul>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}
