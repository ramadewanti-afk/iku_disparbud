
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
import { calculateLinearProjection, getPerformanceColor, cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose, DialogTrigger } from "../ui/dialog";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { sasaranData, tujuanData } from "@/lib/data";

const ikuSchema = z.object({
  level: z.enum(["tujuan", "sasaran"]),
  parentId: z.string().min(1, "Induk (Tujuan/Sasaran) diperlukan"),
  indicator: z.string().min(1, "Indikator diperlukan"),
  unit: z.string().min(1, "Satuan diperlukan"),
  dataSource: z.string().min(1, "Asal perolehan data diperlukan"),
  formula: z.string().min(1, "Formulasi perhitungan diperlukan"),
  urusan: z.enum(["Pariwisata", "Kebudayaan"]),
  startYear: z.number().min(2000, "Tahun harus valid").max(2100, "Tahun harus valid"),
  targets: z.array(z.object({
    year: z.number(),
    value: z.number().nullable(),
  })).min(1),
  achievements: z.array(z.object({
    year: z.number(),
    value: z.number().nullable(),
  })).min(1),
});

type IkuFormValues = z.infer<typeof ikuSchema>;

const EditIkuDialog = ({ iku, onUpdate, children }: { iku: IKUData; onUpdate: (data: IKUData) => void; children: React.ReactNode }) => {
    const [open, setOpen] = React.useState(false);
    const { toast } = useToast();
    const minYear = iku.targets.length > 0 ? Math.min(...iku.targets.map(t => t.year)) : new Date().getFullYear();

    const form = useForm<IkuFormValues>({
        resolver: zodResolver(ikuSchema),
        defaultValues: {
            level: iku.level,
            parentId: iku.parentId,
            indicator: iku.indicator,
            unit: iku.unit,
            dataSource: iku.dataSource,
            formula: iku.formula,
            urusan: iku.urusan,
            startYear: minYear,
            targets: iku.targets,
            achievements: iku.achievements
        },
    });

    const startYear = form.watch("startYear");

    React.useEffect(() => {
        if (startYear && !isNaN(startYear)) {
            const newTargets = Array.from({ length: 5 }, (_, i) => {
                const year = startYear + i;
                const existingTarget = form.getValues('targets').find(t => t.year === year);
                return { year: year, value: existingTarget?.value ?? null };
            });
            const newAchievements = Array.from({ length: 5 }, (_, i) => {
                 const year = startYear + i;
                const existingAchievement = form.getValues('achievements').find(a => a.year === year);
                return { year: year, value: existingAchievement?.value ?? null };
            });
            form.setValue('targets', newTargets);
            form.setValue('achievements', newAchievements);
        }
    }, [startYear, form]);

    const onSubmit = (values: IkuFormValues) => {
        const strategicGoal = values.level === 'sasaran' ? sasaranData.find(s => s.id === values.parentId)?.description : undefined;
        onUpdate({ ...iku, ...values, strategicGoal });
        toast({
            title: "IKU Diperbarui",
            description: `Indikator "${values.indicator}" telah berhasil diperbarui.`,
        });
        setOpen(false);
    };

    const level = form.watch('level');

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="sm:max-w-[800px]">
                <DialogHeader>
                    <DialogTitle>Edit Indikator Kinerja Utama</DialogTitle>
                    <DialogDescription>
                        Perbarui detail IKU, target, dan realisasi.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto pr-6">
                    
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="level" className="text-right">Level</Label>
                        <Controller
                            control={form.control}
                            name="level"
                            render={({ field }) => (
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <SelectTrigger className="col-span-3">
                                    <SelectValue placeholder="Pilih Level" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="tujuan">Tujuan</SelectItem>
                                    <SelectItem value="sasaran">Sasaran</SelectItem>
                                </SelectContent>
                                </Select>
                            )}
                        />
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="parentId" className="text-right">
                            {level === 'tujuan' ? 'Tujuan' : 'Sasaran'}
                        </Label>
                        <Controller
                            control={form.control}
                            name="parentId"
                            render={({ field }) => (
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <SelectTrigger className="col-span-3">
                                    <SelectValue placeholder={`Pilih ${level === 'tujuan' ? 'Tujuan' : 'Sasaran'}`} />
                                </SelectTrigger>
                                <SelectContent>
                                    {(level === 'tujuan' ? tujuanData : sasaranData).map(item => (
                                        <SelectItem key={item.id} value={item.id}>{item.description}</SelectItem>
                                    ))}
                                </SelectContent>
                                </Select>
                            )}
                        />
                    </div>
                    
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

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="urusan" className="text-right">Urusan</Label>
                          <Controller
                            control={form.control}
                            name="urusan"
                            render={({ field }) => (
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <SelectTrigger className="col-span-3">
                                  <SelectValue placeholder="Pilih Urusan" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Pariwisata">Pariwisata</SelectItem>
                                  <SelectItem value="Kebudayaan">Kebudayaan</SelectItem>
                                </SelectContent>
                              </Select>
                            )}
                          />
                    </div>
                     {form.formState.errors.urusan && <p className="col-start-2 col-span-3 text-sm text-destructive">{form.formState.errors.urusan.message}</p>}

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
                    
                     <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="startYear" className="text-right">Tahun Awal</Label>
                        <Controller
                            control={form.control}
                            name="startYear"
                            render={({ field }) => (
                                <Input
                                    id="startYear"
                                    type="number"
                                    placeholder="e.g. 2025"
                                    {...field}
                                    onChange={e => field.onChange(parseInt(e.target.value, 10) || new Date().getFullYear())}
                                    className="col-span-1"
                                />
                            )}
                        />
                    </div>
                    {form.formState.errors.startYear && <p className="col-start-2 col-span-3 text-sm text-destructive">{form.formState.errors.startYear.message}</p>}

                    <div className="col-span-4 mt-4">
                        <Label>Target Tahunan</Label>
                        <div className="grid grid-cols-5 gap-2 mt-2">
                            {form.getValues('targets').map((target, index) => (
                                <div key={index}>
                                    <Label htmlFor={`target-${target.year}`}>{target.year}</Label>
                                     <Controller
                                        control={form.control}
                                        name={`targets.${index}.value`}
                                        render={({ field }) => (
                                            <Input
                                                id={`target-${target.year}`}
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
                            {form.getValues('achievements').map((achievement, index) => (
                                <div key={index}>
                                    <Label htmlFor={`achievement-${achievement.year}`}>{achievement.year}</Label>
                                     <Controller
                                        control={form.control}
                                        name={`achievements.${index}.value`}
                                        render={({ field }) => (
                                            <Input
                                                id={`achievement-${achievement.year}`}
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
        const lastYear = iku.targets.length > 0 ? Math.max(...iku.targets.map(t => t.year)) : new Date().getFullYear();

        return iku.targets.map(target => {
            const achievement = iku.achievements.find(a => a.year === target.year);
            const projValue = projection.find(p => p.year === target.year)?.value;
            
            // Only show projection for future years relative to last achievement
            const lastAchievementYear = Math.max(...iku.achievements.filter(a => a.value !== null).map(a => a.year));
            const showProjection = target.year > lastAchievementYear;

            return {
                year: target.year.toString(),
                target: target.value,
                realisasi: achievement?.value,
                proyeksi: showProjection ? projValue : undefined,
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
                    <Line type="monotone" dataKey="realisasi" stroke="hsl(var(--chart-2))" strokeWidth={2} name="Realisasi" connectNulls={false} />
                    <Line type="monotone" dataKey="proyeksi" stroke="hsl(var(--chart-3))" strokeWidth={2} strokeDasharray="5 5" name="Proyeksi" connectNulls={false} />
                </ComposedChart>
            </ResponsiveContainer>
        </div>
    );
};

const IkuDetailsTable = ({ iku }: { iku: IKUData }) => {
    const lastAchievementData = useMemo(() => {
        const achievementsWithData = iku.achievements.filter(a => a.value !== null);
        if (achievementsWithData.length === 0) return null;

        const lastAchievement = achievementsWithData.reduce((prev, current) => (prev.year > current.year) ? prev : current);
        const correspondingTarget = iku.targets.find(t => t.year === lastAchievement.year);
        
        if (!correspondingTarget || correspondingTarget.value === null || lastAchievement.value === null) return null;
        
        const percentage = (lastAchievement.value / correspondingTarget.value) * 100;
        
        return {
            year: lastAchievement.year,
            value: lastAchievement.value,
            percentage: percentage
        };
    }, [iku]);
    
    return (
        <div className="space-y-2">
            {lastAchievementData && (
                <Card className="bg-muted/50">
                    <CardContent className="p-3 grid grid-cols-2 gap-2">
                        <div className="text-center">
                            <p className="text-xs text-muted-foreground">Capaian Terakhir ({lastAchievementData.year})</p>
                            <p className={cn("text-xl font-bold", getPerformanceColor(lastAchievementData.percentage))}>
                                {lastAchievementData.percentage.toFixed(2)}%
                            </p>
                        </div>
                        <div className="text-center">
                             <p className="text-xs text-muted-foreground">Realisasi Terakhir</p>
                            <p className="text-xl font-bold">
                                {lastAchievementData.value.toLocaleString()} <span className="text-sm font-normal text-muted-foreground">{iku.unit}</span>
                            </p>
                        </div>
                    </CardContent>
                </Card>
            )}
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
        </div>
    );
};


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
    
    const parentDescription = useMemo(() => {
        if (iku.level === 'tujuan') {
            return tujuanData.find(t => t.id === iku.parentId)?.description;
        }
        return iku.strategicGoal;
    }, [iku]);

    const cardColorClass = iku.urusan === 'Pariwisata' 
        ? 'border-green-500/50' 
        : 'border-blue-500/50';

    return (
        <>
            <Card className={cn("flex flex-col", cardColorClass)}>
                <CardHeader>
                    <div className="flex justify-between items-start gap-2">
                        <div className="flex-1 space-y-1">
                            <CardDescription>{parentDescription}</CardDescription>
                            <CardDescription className="font-semibold text-muted-foreground">
                                Indikator Kinerja Utama (IKU) {iku.level === 'tujuan' ? 'Tujuan' : 'Sasaran'}
                            </CardDescription>
                            <CardTitle className="text-xl font-headline leading-tight">{iku.indicator}</CardTitle>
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
                        <p><strong>Urusan:</strong> {iku.urusan}</p>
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
