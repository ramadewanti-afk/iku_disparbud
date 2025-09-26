"use client";
import React, { useMemo, useState, useTransition } from "react";
import { Bar, BarChart, Line, LineChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, ComposedChart, ReferenceLine } from "recharts";
import { BrainCircuit, FileText, Loader, Pencil } from "lucide-react";

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { getExecutiveSummaryAction, getRecommendationsAction } from "@/app/actions";
import type { IKUData } from "@/lib/types";
import { calculateLinearProjection, getPerformanceColor } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose, DialogTrigger } from "../ui/dialog";
import { Label } from "../ui/label";
import { Input } from "../ui/input";

const EditIkuDialog = ({ iku, onUpdate, children }: { iku: IKUData; onUpdate: (data: IKUData) => void; children: React.ReactNode }) => {
    const [open, setOpen] = useState(false);
    const [achievements, setAchievements] = useState(iku.achievements);

    const handleUpdate = () => {
        onUpdate({ ...iku, achievements });
        setOpen(false);
    }
    
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit Realisasi IKU</DialogTitle>
                    <DialogDescription>{iku.indicator}</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <Label>Realisasi Tahunan</Label>
                    <div className="grid grid-cols-5 gap-2 mt-2">
                        {achievements.map((item, index) => (
                            <div key={item.year}>
                                <Label htmlFor={`achievement-${item.year}`}>{item.year}</Label>
                                <Input
                                    id={`achievement-${item.year}`}
                                    type="number"
                                    placeholder="0"
                                    value={item.value === null ? '' : item.value}
                                    onChange={e => {
                                        const newValue = e.target.value === '' ? null : Number(e.target.value);
                                        const newAchievements = [...achievements];
                                        newAchievements[index].value = newValue;
                                        setAchievements(newAchievements);
                                    }}
                                />
                            </div>
                        ))}
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="secondary">Batal</Button>
                    </DialogClose>
                    <Button onClick={handleUpdate}>Simpan Perubahan</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};


const AiResultDialog = ({ open, setOpen, title, content }: { open: boolean, setOpen: (open: boolean) => void, title: string, content: string | null }) => (
    <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>{title}</AlertDialogTitle>
                <AlertDialogDescription className="max-h-[60vh] overflow-y-auto whitespace-pre-wrap">
                    {content || "Generating insights..."}
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogAction>Tutup</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
);

const IkuPerformanceChart = ({ iku }: { iku: IKUData }) => {
    const chartData = useMemo(() => {
        const projection = calculateLinearProjection(iku.achievements);
        return iku.targets.map(target => {
            const achievement = iku.achievements.find(a => a.year === target.year);
            const proj = projection.find(p => p.year === target.year);
            return {
                year: target.year.toString(),
                target: target.value,
                realisasi: achievement?.value,
                proyeksi: proj?.value,
            };
        });
    }, [iku]);

    return (
        <div className="h-[250px] w-full">
            <ResponsiveContainer>
                <ComposedChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="year" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(value) => typeof value === 'number' ? value.toLocaleString() : ''} />
                    <Tooltip
                        contentStyle={{
                            background: "hsl(var(--background))",
                            borderColor: "hsl(var(--border))"
                        }}
                    />
                    <Legend wrapperStyle={{fontSize: "12px"}}/>
                    <Bar dataKey="target" fill="hsl(var(--chart-1))" name="Target" radius={[4, 4, 0, 0]} />
                    <Line type="monotone" dataKey="realisasi" stroke="hsl(var(--chart-2))" strokeWidth={2} name="Realisasi" />
                    <Line type="monotone" dataKey="proyeksi" stroke="hsl(var(--chart-3))" strokeWidth={2} strokeDasharray="5 5" name="Proyeksi" />
                    <ReferenceLine y={100} label={{ value: "100%", position: 'right', fill: 'hsl(var(--accent))' }} stroke="hsl(var(--accent))" strokeDasharray="3 3" isFront={true} />
                </ComposedChart>
            </ResponsiveContainer>
        </div>
    );
};

const IkuDetailsTable = ({ iku }: { iku: IKUData }) => (
    <Table>
        <TableHeader>
            <TableRow>
                <TableHead>Tahun</TableHead>
                <TableHead>Target</TableHead>
                <TableHead>Realisasi</TableHead>
                <TableHead>Capaian</TableHead>
            </TableRow>
        </TableHeader>
        <TableBody>
            {iku.targets.map(targetItem => {
                const achievementItem = iku.achievements.find(a => a.year === targetItem.year);
                const percentage = targetItem.value && achievementItem?.value ? (achievementItem.value / targetItem.value) * 100 : null;
                return (
                    <TableRow key={targetItem.year}>
                        <TableCell>{targetItem.year}</TableCell>
                        <TableCell>{targetItem.value?.toLocaleString() ?? '-'}</TableCell>
                        <TableCell>{achievementItem?.value?.toLocaleString() ?? '-'}</TableCell>
                        <TableCell>
                            {percentage !== null ? (
                                <Badge variant="outline" className={getPerformanceColor(percentage)}>
                                    {percentage.toFixed(2)}%
                                </Badge>
                            ) : '-'}
                        </TableCell>
                    </TableRow>
                );
            })}
        </TableBody>
    </Table>
);


export function IkuCard({ iku, isAdmin, onUpdate }: { iku: IKUData; isAdmin: boolean; onUpdate: (data: IKUData) => void }) {
    const { toast } = useToast();
    const [isPending, startTransition] = useTransition();
    const [aiResult, setAiResult] = useState<string | null>(null);
    const [aiDialog, setAiDialog] = useState<{ open: boolean, title: string }>({ open: false, title: '' });

    const handleAiAction = (action: 'summary' | 'recommendations') => {
        setAiDialog({ open: true, title: action === 'summary' ? "Ringkasan Eksekutif" : "Rekomendasi Kinerja" });
        setAiResult(null);

        startTransition(async () => {
            try {
                const result = action === 'summary'
                    ? await getExecutiveSummaryAction(iku)
                    : await getRecommendationsAction(iku);
                setAiResult(result);
            } catch (error) {
                setAiResult("Gagal menghasilkan insight. Silakan coba lagi.");
                toast({
                    title: "Terjadi Kesalahan",
                    description: "Tidak dapat terhubung ke layanan AI.",
                    variant: "destructive",
                });
            }
        });
    };

    return (
        <>
            <Card className="flex flex-col">
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <div>
                            <CardDescription>{iku.strategicGoal}</CardDescription>
                            <CardTitle className="text-xl font-headline">{iku.indicator}</CardTitle>
                        </div>
                        {isAdmin && (
                            <EditIkuDialog iku={iku} onUpdate={onUpdate}>
                                <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
                                    <Pencil className="h-4 w-4" />
                                </Button>
                            </EditIkuDialog>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="flex-grow space-y-4">
                    <IkuPerformanceChart iku={iku} />
                    <IkuDetailsTable iku={iku} />
                </CardContent>
                <CardFooter className="gap-2">
                    <Button variant="outline" className="w-full" onClick={() => handleAiAction('summary')} disabled={isPending}>
                        {isPending && aiDialog.title.includes("Ringkasan") ? <Loader className="animate-spin" /> : <FileText />}
                        Ringkasan
                    </Button>
                    <Button variant="outline" className="w-full" onClick={() => handleAiAction('recommendations')} disabled={isPending}>
                        {isPending && aiDialog.title.includes("Rekomendasi") ? <Loader className="animate-spin" /> : <BrainCircuit />}
                        Rekomendasi
                    </Button>
                </CardFooter>
            </Card>
            <AiResultDialog
                open={aiDialog.open}
                setOpen={(open) => setAiDialog(prev => ({ ...prev, open }))}
                title={aiDialog.title}
                content={isPending ? "Menganalisis data, mohon tunggu..." : aiResult}
            />
        </>
    );
}
