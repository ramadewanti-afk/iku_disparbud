"use client";
import React, { useMemo, useState, useTransition } from "react";
import { Bar, BarChart, Line, LineChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, ComposedChart, ReferenceLine } from "recharts";
import { BrainCircuit, FileText, Loader, Pencil, Trash2 } from "lucide-react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";


import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { getExecutiveSummaryAction, getRecommendationsAction } from "@/app/actions";
import type { IKUData } from "@/lib/types";
import { calculateLinearProjection, getPerformanceColor } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose, DialogTrigger } from "../ui/dialog";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";

const ikuSchema = z.object({
  strategicGoal: z.string().min(1, "Sasaran strategis diperlukan"),
  indicator: z.string().min(1, "Indikator diperlukan"),
  unit: z.string().min(1, "Satuan diperlukan"),
  dataSource: z.string().min(1, "Asal perolehan data diperlukan"),
  formula: z.string().min(1, "Formulasi perhitungan diperlukan"),
  targets: z.array(z.object({
    year: z.number(),
    value: z.number().nullable(),
  })).min(5),
  achievements: z.array(z.object({
    year: z.number(),
    value: z.number().nullable(),
  })).min(5),
});

type IkuFormValues = z.infer<typeof ikuSchema>;

const EditIkuDialog = ({ iku, onUpdate, children }: { iku: IKUData; onUpdate: (data: IKUData) => void; children: React.ReactNode }) => {
    const [open, setOpen] = React.useState(false);
    const { toast } = useToast();

    const form = useForm<IkuFormValues>({
        resolver: zodResolver(ikuSchema),
        defaultValues: {
            strategicGoal: iku.strategicGoal,
            indicator: iku.indicator,
            unit: iku.unit,
            dataSource: iku.dataSource,
            formula: iku.formula,
            targets: iku.targets,
            achievements: iku.achievements
        },
    });

    const onSubmit = (values: IkuFormValues) => {
        onUpdate({ ...iku, ...values });
        toast({
            title: "IKU Diperbarui",
            description: `Indikator "${values.indicator}" telah berhasil diperbarui.`,
        });
        setOpen(false);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="sm:max-w-[625px]">
                <DialogHeader>
                    <DialogTitle>Edit Indikator Kinerja Utama</DialogTitle>
                    <DialogDescription>
                        Perbarui detail IKU, target, dan realisasi.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto pr-6">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="strategicGoal" className="text-right">Sasaran</Label>
                        <Input id="strategicGoal" {...form.register("strategicGoal")} className="col-span-3" />
                    </div>
                    {form.formState.errors.strategicGoal && <p className="col-start-2 col-span-3 text-sm text-destructive">{form.formState.errors.strategicGoal.message}</p>}
                    
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="indicator" className="text-right">Indikator</Label>
                        <Input id="indicator" {...form.register("indicator")} className="col-span-3" />
                    </div>
                    {form.formState.errors.indicator && <p className="col-start-2 col-span-3 text-sm text-destructive">{form.formState.errors.indicator.message}</p>}

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="unit" className="text-right">Satuan</Label>
                        <Input id="unit" {...form.register("unit")} className="col-span-3" />
                    </div>
                    {form.formState.errors.unit && <p className="col-start-2 col-span-3 text-sm text-destructive">{form.formState.errors.unit.message}</p>}

                    <div className="grid grid-cols-4 items-start gap-4">
                        <Label htmlFor="dataSource" className="text-right pt-2">Asal Data</Label>
                        <Input id="dataSource" {...form.register("dataSource")} className="col-span-3" />
                    </div>
                    {form.formState.errors.dataSource && <p className="col-start-2 col-span-3 text-sm text-destructive">{form.formState.errors.dataSource.message}</p>}

                    <div className="grid grid-cols-4 items-start gap-4">
                        <Label htmlFor="formula" className="text-right pt-2">Formulasi</Label>
                        <Textarea id="formula" {...form.register("formula")} className="col-span-3" />
                    </div>
                    {form.formState.errors.formula && <p className="col-start-2 col-span-3 text-sm text-destructive">{form.formState.errors.formula.message}</p>}
                    
                    <div className="col-span-4 mt-4">
                        <Label>Target Tahunan</Label>
                        <div className="grid grid-cols-5 gap-2 mt-2">
                            {form.getValues('targets').map((_, index) => (
                                <div key={index}>
                                    <Label htmlFor={`target-${2025+index}`}>{2025 + index}</Label>
                                     <Controller
                                        control={form.control}
                                        name={`targets.${index}.value`}
                                        render={({ field }) => (
                                            <Input
                                                id={`target-${2025+index}`}
                                                type="number"
                                                placeholder="0"
                                                value={field.value === null ? '' : field.value}
                                                onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))}
                                            />
                                        )}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                     <div className="col-span-4 mt-4">
                        <Label>Realisasi Tahunan</Label>
                        <div className="grid grid-cols-5 gap-2 mt-2">
                            {form.getValues('achievements').map((_, index) => (
                                <div key={index}>
                                    <Label htmlFor={`achievement-${2025+index}`}>{2025 + index}</Label>
                                     <Controller
                                        control={form.control}
                                        name={`achievements.${index}.value`}
                                        render={({ field }) => (
                                            <Input
                                                id={`achievement-${2025+index}`}
                                                type="number"
                                                placeholder="0"
                                                value={field.value === null ? '' : field.value}
                                                onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))}
                                            />
                                        )}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    <DialogFooter className="mt-4 sticky bottom-0 bg-background py-4">
                        <DialogClose asChild>
                            <Button type="button" variant="secondary">Batal</Button>
                        </DialogClose>
                        <Button type="submit">Simpan Perubahan</Button>
                    </DialogFooter>
                </form>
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


export function IkuCard({ iku, isAdmin, onUpdate, onDelete }: { iku: IKUData; isAdmin: boolean; onUpdate: (data: IKUData) => void; onDelete: (id: string) => void; }) {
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

    const handleDelete = () => {
        onDelete(iku.id);
        toast({
            title: "IKU Dihapus",
            description: `Indikator "${iku.indicator}" telah berhasil dihapus.`,
        });
    }

    return (
        <>
            <Card className="flex flex-col">
                <CardHeader>
                    <div className="flex justify-between items-start gap-2">
                        <div className="flex-1">
                            <CardDescription>{iku.strategicGoal}</CardDescription>
                            <CardTitle className="text-xl font-headline">{iku.indicator}</CardTitle>
                            <CardDescription>Indikator Sasaran</CardDescription>
                        </div>
                        {isAdmin && (
                             <div className="flex flex-shrink-0">
                                <EditIkuDialog iku={iku} onUpdate={onUpdate}>
                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                        <Pencil className="h-4 w-4" />
                                    </Button>
                                </EditIkuDialog>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Anda yakin ingin menghapus?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                Tindakan ini tidak dapat dibatalkan. Ini akan menghapus IKU secara permanen.
                                                <br /><br />
                                                <strong>Indikator:</strong> {iku.indicator}
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Batal</AlertDialogCancel>
                                            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">Hapus</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </div>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="flex-grow space-y-4">
                    <IkuPerformanceChart iku={iku} />
                    <div className="text-xs text-muted-foreground space-y-1">
                        <p><strong>Satuan:</strong> {iku.unit}</p>
                        <p><strong>Asal Data:</strong> {iku.dataSource}</p>
                        <p><strong>Formulasi:</strong> {iku.formula}</p>
                    </div>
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
