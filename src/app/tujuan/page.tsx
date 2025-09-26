import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { tujuanData } from "@/lib/data";

export default function TujuanPage() {
    return (
        <div className="flex flex-col h-full">
            <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-8">
                <h1 className="text-2xl font-bold font-headline">Tujuan</h1>
            </header>
            <main className="flex-1 p-4 md:p-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Tujuan Strategis Dinas Pariwisata dan Kebudayaan</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-1/2">Tujuan</TableHead>
                                    <TableHead>Indikator Tujuan</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {tujuanData.map((tujuan) => (
                                    <TableRow key={tujuan.id}>
                                        <TableCell className="font-medium align-top">{tujuan.description}</TableCell>
                                        <TableCell className="align-top">
                                            <ul className="list-disc pl-5 space-y-1">
                                                {tujuan.indicators.map((indicator, index) => (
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
