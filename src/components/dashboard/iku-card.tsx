
"use client";
import React, { useMemo, useState, useEffect } from "react";
import { Line, Bar, ComposedChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, Cell } from "recharts";
import { Edit, Pencil, Save, Trash2, X } from "lucide-react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import type { IKUData, SasaranData, TujuanData } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose, DialogTrigger } from "../ui/dialog";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { getSasaranData } from "@/lib/sasaran-data";
import { getUrusanList } from "@/lib/urusan-data";
import { getBidangList } from "@/lib/bidang-data";
import { getTujuanData } from "@/lib/tujuan-data";

const ikuSchema = z.object({
  level: z.enum(["tujuan", "sasaran"], { required_error: "Level diperlukan" }),
  parentId: z.string().min(1, "Induk (Tujuan/Sasaran) diperlukan"),
  indicator: z.string().min(1, "Indikator diperlukan"),
  unit: z.string().min(1, "Satuan diperlukan"),
  dataSource: z.string().min(1, "Sumber data diperlukan"),
  formula: z.string().min(1, "Formulasi perhitungan diperlukan"),
  numeratorLabel: z.string().optional(),
  denominatorLabel: z.string().optional(),
  urusan: z.string({ required_error: "Urusan diperlukan" }),
  penanggungJawab: z.string({ required_error: "Penanggung Jawab diperlukan" }),
  startYear: z.number().min(2000, "Tahun harus valid").max(2100, "Tahun harus valid"),
  planningPeriod: z.number().min(1, "Periode minimal 1 tahun").max(20, "Periode maksimal 20 tahun"),
  targets: z.array(z.object({
    year: z.number(),
    value: z.number().nullable(),
    numerator: z.number().nullable(),
    denominator: z.number().nullable(),
    description: z.string().nullable(),
    numeratorDescription: z.string().nullable(),
    denominatorDescription: z.string().nullable(),
  })).min(1),
});

type IkuFormValues = z.infer<typeof ikuSchema>;

const EditIkuDialog = ({ iku, onUpdate, children }: { iku: IKUData; onUpdate: (data: IKUData) => void; children: React.ReactNode }) => {
    const [open, setOpen] = React.useState(false);
    const { toast } = useToast();
    const minYear = iku.targets.length > 0 ? Math.min(...iku.targets.map(t => t.year)) : new Date().getFullYear();
    
    const [urusanList, setUrusanList] = React.useState<string[]>([]);
    const [tujuanData, setTujuanData] = React.useState<TujuanData[]>([]);
    const [sasaranData, setSasaranData] = React.useState<SasaranData[]>([]);
    const [bidangList, setBidangList] = React.useState<string[]>([]);
  
    React.useEffect(() => {
        const fetchDropdownData = async () => {
            const [urusan, tujuan, sasaran, bidang] = await Promise.all([
                getUrusanList(),
                getTujuanData(),
                getSasaranData(),
                getBidangList()
            ]);
            setUrusanList(urusan);
            setTujuanData(tujuan);
            setSasaranData(sasaran);
            setBidangList(bidang);
        };
        if (open) {
            fetchDropdownData();
        }
    }, [open]);


    const form = useForm<IkuFormValues>({
        resolver: zodResolver(ikuSchema),
        defaultValues: {
            level: iku.level,
            parentId: iku.parentId,
            indicator: iku.indicator,
            unit: iku.unit,
            dataSource: iku.dataSource,
            formula: iku.formula,
            numeratorLabel: iku.numeratorLabel || "",
            denominatorLabel: iku.denominatorLabel || "",
            urusan: iku.urusan,
            penanggungJawab: iku.penanggungJawab,
            startYear: minYear,
            planningPeriod: iku.targets.length,
            targets: iku.targets.map(t => ({
                ...t,
                description: t.description ?? null,
                numeratorDescription: t.numeratorDescription ?? null,
                denominatorDescription: t.denominatorDescription ?? null,
            })),
        },
    });

    const urusan = form.watch("urusan");
    const level = form.watch("level");
    const formula = form.watch("formula");
    const numeratorLabel = form.watch("numeratorLabel");
    const denominatorLabel = form.watch("denominatorLabel");
    const hasNumeratorOrDenominator = numeratorLabel || denominatorLabel;

    const filteredTujuan = React.useMemo(() => tujuanData.filter(t => t.urusan === urusan), [urusan, tujuanData]);
    const filteredSasaran = React.useMemo(() => {
        const tujuanIdsForUrusan = filteredTujuan.map(t => t.id);
        return sasaranData.filter(s => tujuanIdsForUrusan.includes(s.tujuanId));
    }, [filteredTujuan, sasaranData]);

    React.useEffect(() => {
        if(open) {
            form.reset({
                level: iku.level,
                parentId: iku.parentId,
                indicator: iku.indicator,
                unit: iku.unit,
                dataSource: iku.dataSource,
                formula: iku.formula,
                numeratorLabel: iku.numeratorLabel || "",
                denominatorLabel: iku.denominatorLabel || "",
                urusan: iku.urusan,
                penanggungJawab: iku.penanggungJawab,
                startYear: minYear,
                planningPeriod: iku.targets.length,
                targets: iku.targets.map(t => ({
                    ...t,
                    description: t.description ?? null,
                    numeratorDescription: t.numeratorDescription ?? null,
                    denominatorDescription: t.denominatorDescription ?? null,
                })),
            });
        }
    }, [open, iku, minYear, form]);

    React.useEffect(() => {
        form.setValue('parentId', '');
    }, [urusan, level, form]);
    
    const startYear = form.watch("startYear");
    const planningPeriod = form.watch("planningPeriod");
    
    React.useEffect(() => {
        const period = planningPeriod > 0 ? planningPeriod : 1;
        if (startYear && !isNaN(startYear)) {
            const currentTargets = form.getValues('targets') || [];
            const newTargets = Array.from({ length: period }, (_, i) => {
                const year = startYear + i;
                const existingTarget = currentTargets.find(t => t.year === year);
                return { 
                    year: year, 
                    value: existingTarget?.value ?? null,
                    numerator: existingTarget?.numerator ?? null,
                    denominator: existingTarget?.denominator ?? null,
                    description: existingTarget?.description ?? null,
                    numeratorDescription: existingTarget?.numeratorDescription ?? null,
                    denominatorDescription: existingTarget?.denominatorDescription ?? null,
                };
            });
            form.setValue('targets', newTargets);
        }
    }, [startYear, planningPeriod, form]);


    const onSubmit = (values: IkuFormValues) => {
        const parentDescription = values.level === 'sasaran' 
            ? sasaranData.find(s => s.id === values.parentId)?.description 
            : undefined;

        const newAchievements = values.targets.map(target => {
            const existingAchievement = iku.achievements.find(ach => ach.year === target.year);
            return existingAchievement || { year: target.year, value: null, numerator: null, denominator: null, description: null, numeratorDescription: null, denominatorDescription: null };
        });

        const updatedIku: IKUData = { 
            ...iku, 
            ...values, 
            achievements: newAchievements, 
        };
        
        if (values.level === 'sasaran') {
          updatedIku.strategicGoal = parentDescription;
        } else {
          delete updatedIku.strategicGoal;
        }

        if (updatedIku.strategicGoal === undefined) {
            delete updatedIku.strategicGoal;
        }


        onUpdate(updatedIku);
        toast({
            title: "IKU Diperbarui",
            description: `Indikator "${values.indicator}" telah berhasil diperbarui.`,
        });
        setOpen(false);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="sm:max-w-3xl">
                <DialogHeader>
                    <DialogTitle>Edit Indikator Kinerja Utama</DialogTitle>
                    <DialogDescription>
                        Perbarui detail IKU dan target.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4 max-h-[70vh] overflow-y-auto pr-6">
                    
                    <div className="space-y-2">
                        <Label htmlFor="urusan">Urusan</Label>
                          <Controller
                            control={form.control}
                            name="urusan"
                            render={({ field }) => (
                              <Select onValueChange={(value) => { field.onChange(value); }} value={field.value}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Pilih Urusan" />
                                </SelectTrigger>
                                <SelectContent>
                                  {urusanList.map(u => (
                                    <SelectItem key={u} value={u}>{u}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          />
                           {form.formState.errors.urusan && <p className="text-sm text-destructive">{form.formState.errors.urusan.message}</p>}
                    </div>
                    
                    <div className="space-y-2">
                        <Label htmlFor="level">Level</Label>
                        <Controller
                            control={form.control}
                            name="level"
                            render={({ field }) => (
                                <Select onValueChange={(value) => { field.onChange(value); }} value={field.value}>
                                <SelectTrigger>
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

                    <div className="space-y-2">
                        <Label htmlFor="parentId">
                            {level === 'tujuan' ? 'Tujuan' : 'Sasaran'}
                        </Label>
                        <Controller
                            control={form.control}
                            name="parentId"
                            render={({ field }) => (
                                <Select onValueChange={field.onChange} value={field.value}>
                                <SelectTrigger>
                                    <SelectValue placeholder={`Pilih ${level === 'tujuan' ? 'Tujuan' : 'Sasaran'}`} />
                                </SelectTrigger>
                                <SelectContent>
                                    {(level === 'tujuan' ? filteredTujuan : filteredSasaran).map(item => (
                                        <SelectItem key={item.id} value={item.id}>{item.description}</SelectItem>
                                    ))}
                                </SelectContent>
                                </Select>
                            )}
                        />
                        {form.formState.errors.parentId && <p className="text-sm text-destructive">{form.formState.errors.parentId.message}</p>}
                    </div>
                    
                    <div className="space-y-2">
                        <Label htmlFor="indicator">Indikator</Label>
                        <Input id="indicator" {...form.register("indicator")} />
                        {form.formState.errors.indicator && <p className="text-sm text-destructive">{form.formState.errors.indicator.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="unit">Satuan</Label>
                        <Input id="unit" {...form.register("unit")} />
                        {form.formState.errors.unit && <p className="text-sm text-destructive">{form.formState.errors.unit.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="penanggungJawab">Penanggung Jawab</Label>
                        <Controller
                            control={form.control}
                            name="penanggungJawab"
                            render={({ field }) => (
                                <Select onValueChange={field.onChange} value={field.value}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih Penanggung Jawab" />
                                </SelectTrigger>
                                <SelectContent>
                                    {bidangList.map(bidang => (
                                    <SelectItem key={bidang} value={bidang}>{bidang}</SelectItem>
                                    ))}
                                </SelectContent>
                                </Select>
                            )}
                        />
                         {form.formState.errors.penanggungJawab && <p className="text-sm text-destructive">{form.formState.errors.penanggungJawab.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="dataSource">Sumber Data</Label>
                        <Input id="dataSource" {...form.register("dataSource")} />
                        {form.formState.errors.dataSource && <p className="text-sm text-destructive">{form.formState.errors.dataSource.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="formula">Formulasi/Detail Perhitungan</Label>
                        <Textarea id="formula" {...form.register("formula")} />
                        {form.formState.errors.formula && <p className="text-sm text-destructive">{form.formState.errors.formula.message}</p>}
                    </div>

                     <div className="space-y-2">
                        <Label htmlFor="numeratorLabel">Label Pembilang (Opsional)</Label>
                        <Input id="numeratorLabel" {...form.register("numeratorLabel")} placeholder="cth: Jumlah Kunjungan"/>
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="denominatorLabel">Label Penyebut (Opsional)</Label>
                        <Input id="denominatorLabel" {...form.register("denominatorLabel")} placeholder="cth: Total Populasi"/>
                    </div>
                    
                     <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="startYear">Tahun Awal</Label>
                            <Controller
                                control={form.control}
                                name="startYear"
                                render={({ field }) => (
                                    <Input
                                        id="startYear"
                                        type="number"
                                        placeholder="cth: 2025"
                                        {...field}
                                        onChange={e => field.onChange(parseInt(e.target.value, 10) || new Date().getFullYear())}
                                    />
                                )}
                            />
                            {form.formState.errors.startYear && <p className="text-sm text-destructive">{form.formState.errors.startYear.message}</p>}
                        </div>
                        <div className="space-y-2">
                             <Label htmlFor="planningPeriod">Periode (Tahun)</Label>
                             <Controller
                                control={form.control}
                                name="planningPeriod"
                                render={({ field }) => (
                                    <Input
                                        id="planningPeriod"
                                        type="number"
                                        placeholder="cth: 5"
                                        {...field}
                                        onChange={e => field.onChange(parseInt(e.target.value, 10) || 5)}
                                    />
                                )}
                            />
                            {form.formState.errors.planningPeriod && <p className="text-sm text-destructive">{form.formState.errors.planningPeriod.message}</p>}
                        </div>
                    </div>

                    <div className="space-y-4">
                        <Label>Target Tahunan</Label>
                        <div className="space-y-4">
                            {form.getValues('targets').map((target, index) => (
                                <div key={index} className="p-4 border rounded-md space-y-4 bg-muted/50">
                                    <Label htmlFor={`target-value-${target.year}`} className="font-semibold text-base">{target.year}</Label>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor={`target-value-${target.year}`}>Target</Label>
                                            <Controller
                                                control={form.control}
                                                name={`targets.${index}.value`}
                                                render={({ field }) => (
                                                    <Input
                                                        id={`target-value-${target.year}`}
                                                        type="number"
                                                        step="any"
                                                        placeholder="Nilai Target"
                                                        value={field.value === null ? '' : String(field.value)}
                                                        onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))}
                                                    />
                                                )}
                                            />
                                        </div>
                                        {!hasNumeratorOrDenominator && (
                                        <div className="space-y-2">
                                            <Label htmlFor={`target-description-${target.year}`}>Keterangan Target</Label>
                                            <Controller
                                                control={form.control}
                                                name={`targets.${index}.description`}
                                                render={({ field }) => (
                                                    <Textarea
                                                        id={`target-description-${target.year}`}
                                                        placeholder="Keterangan umum untuk target"
                                                        value={field.value ?? ''}
                                                        onChange={e => field.onChange(e.target.value === '' ? null : e.target.value)}
                                                        rows={1}
                                                    />
                                                )}
                                            />
                                        </div>
                                        )}
                                    </div>
                                    
                                    {hasNumeratorOrDenominator && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                                            <div className="space-y-2">
                                                <Label htmlFor={`target-numerator-${target.year}`}>{numeratorLabel || "Pembilang"}</Label>
                                                <Controller
                                                    control={form.control}
                                                    name={`targets.${index}.numerator`}
                                                    render={({ field }) => (
                                                        <Input
                                                            id={`target-numerator-${target.year}`}
                                                            type="number"
                                                            step="any"
                                                            placeholder={`Nilai ${numeratorLabel || "Pembilang"}`}
                                                            value={field.value === null ? '' : String(field.value)}
                                                            onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))}
                                                        />
                                                    )}
                                                />
                                                <Controller
                                                    control={form.control}
                                                    name={`targets.${index}.numeratorDescription`}
                                                    render={({ field }) => (
                                                        <Textarea
                                                            id={`target-numerator-description-${target.year}`}
                                                            placeholder={`Keterangan untuk ${numeratorLabel || "Pembilang"}`}
                                                            value={field.value ?? ''}
                                                            onChange={e => field.onChange(e.target.value === '' ? null : e.target.value)}
                                                            rows={1}
                                                        />
                                                    )}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor={`target-denominator-${target.year}`}>{denominatorLabel || "Penyebut"}</Label>
                                                <Controller
                                                    control={form.control}
                                                    name={`targets.${index}.denominator`}
                                                    render={({ field }) => (
                                                        <Input
                                                            id={`target-denominator-${target.year}`}
                                                            type="number"
                                                            step="any"
                                                            placeholder={`Nilai ${denominatorLabel || "Penyebut"}`}
                                                            value={field.value === null ? '' : String(field.value)}
                                                            onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))}
                                                        />
                                                    )}
                                                />
                                                <Controller
                                                    control={form.control}
                                                    name={`targets.${index}.denominatorDescription`}
                                                    render={({ field }) => (
                                                        <Textarea
                                                            id={`target-denominator-description-${target.year}`}
                                                            placeholder={`Keterangan untuk ${denominatorLabel || "Penyebut"}`}
                                                            value={field.value ?? ''}
                                                            onChange={e => field.onChange(e.target.value === '' ? null : e.target.value)}
                                                            rows={1}
                                                        />
                                                    )}
                                                />
                                            </div>
                                            <p className="text-xs text-muted-foreground italic md:col-span-2">{formula}</p>
                                        </div>
                                    )}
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

const baseColors = [
    { h: 220, s: 13, l: 69 }, // chart-1
    { h: 147, s: 50, l: 47 }, // chart-2
    { h: 27,  s: 87, l: 67 }, // chart-3
    { h: 280, s: 85, l: 60 }, // chart-4
    { h: 180, s: 75, l: 45 }, // chart-5
];

const generateColor = (index: number) => {
    const baseColorIndex = index % baseColors.length;
    const cycle = Math.floor(index / baseColors.length);
    const color = baseColors[baseColorIndex];
    
    // Slightly alter hue and lightness for each cycle to create unique colors
    const hue = (color.h + cycle * 30) % 360;
    // Alternate between slightly lighter and darker
    const lightness = cycle % 2 === 0 
        ? Math.min(90, color.l + cycle * 5)
        : Math.max(20, color.l - cycle * 5);
        
    return `hsl(${hue}, ${color.s}%, ${lightness}%)`;
};


const IkuPerformanceChart = ({ iku }: { iku: IKUData }) => {
    const chartData = useMemo(() => {
        return iku.targets.map((target, index) => {
            const achievement = iku.achievements.find(a => a.year === target.year);
            return {
                year: target.year.toString(),
                target: target.value,
                realisasi: achievement?.value,
                fill: generateColor(index),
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
                    <Bar dataKey="target" name="Target" radius={[4, 4, 0, 0]}>
                       {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                    </Bar>
                    <Line type="monotone" dataKey="realisasi" stroke="hsl(var(--primary))" name="Realisasi" strokeWidth={2} />
                </ComposedChart>
            </ResponsiveContainer>
        </div>
    );
};

const IkuDetailsTable = ({ iku }: { iku: IKUData }) => {
    const hasNumeratorOrDenominator = iku.numeratorLabel || iku.denominatorLabel;

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead className="text-center">Tahun</TableHead>
                    <TableHead className="text-center">Target ({iku.unit})</TableHead>
                    {hasNumeratorOrDenominator ? (
                        <>
                            <TableHead className="text-center">{iku.numeratorLabel || 'Pembilang'}</TableHead>
                            <TableHead className="text-center">{iku.denominatorLabel || 'Penyebut'}</TableHead>
                        </>
                    ) : (
                        <TableHead className="w-[40%] text-center">Formulasi / Keterangan</TableHead>
                    )}
                    {!hasNumeratorOrDenominator && <TableHead className="text-center">Keterangan</TableHead>}
                </TableRow>
            </TableHeader>
            <TableBody>
                {iku.targets.map(targetItem => (
                    <TableRow key={targetItem.year}>
                        <TableCell className="text-center font-medium">{targetItem.year}</TableCell>
                        <TableCell className="text-center">{targetItem.value?.toLocaleString() ?? '-'}</TableCell>
                        {hasNumeratorOrDenominator ? (
                            <>
                                <TableCell className="text-center align-top">
                                    {targetItem.numerator?.toLocaleString() ?? '-'}
                                    {targetItem.numeratorDescription && <p className="text-xs text-muted-foreground mt-1 pt-1 border-t">{targetItem.numeratorDescription}</p>}
                                </TableCell>
                                <TableCell className="text-center align-top">
                                    {targetItem.denominator?.toLocaleString() ?? '-'}
                                     {targetItem.denominatorDescription && <p className="text-xs text-muted-foreground mt-1 pt-1 border-t">{targetItem.denominatorDescription}</p>}
                                </TableCell>
                            </>
                        ) : (
                             <TableCell className="text-left align-top italic text-muted-foreground">
                                {iku.formula}
                             </TableCell>
                        )}
                        {!hasNumeratorOrDenominator && (
                            <TableCell className="text-left text-xs align-top">
                                 {targetItem.description ?? '-'}
                            </TableCell>
                        )}
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
};

const IkuRealisasiTable = ({ iku, onUpdate, isAdmin }: { iku: IKUData, onUpdate: (data: IKUData) => void, isAdmin: boolean }) => {
    const [editingYear, setEditingYear] = useState<number | null>(null);
    const [editValues, setEditValues] = useState<{ value: string; numerator: string; denominator: string; description: string; numeratorDescription: string; denominatorDescription: string; }>({ value: "", numerator: "", denominator: "", description: "", numeratorDescription: "", denominatorDescription: "" });
    const hasNumeratorOrDenominator = iku.numeratorLabel || iku.denominatorLabel;

    const handleEdit = (year: number, achievement: IKUData['achievements'][0] | undefined) => {
        setEditingYear(year);
        setEditValues({
            value: achievement?.value === null || achievement?.value === undefined ? "" : String(achievement.value),
            numerator: achievement?.numerator === null || achievement?.numerator === undefined ? "" : String(achievement.numerator),
            denominator: achievement?.denominator === null || achievement?.denominator === undefined ? "" : String(achievement.denominator),
            description: achievement?.description === null || achievement?.description === undefined ? "" : String(achievement.description),
            numeratorDescription: achievement?.numeratorDescription === null || achievement?.numeratorDescription === undefined ? "" : String(achievement.numeratorDescription),
            denominatorDescription: achievement?.denominatorDescription === null || achievement?.denominatorDescription === undefined ? "" : String(achievement.denominatorDescription),
        });
    };

    const handleCancel = () => {
        setEditingYear(null);
        setEditValues({ value: "", numerator: "", denominator: "", description: "", numeratorDescription: "", denominatorDescription: "" });
    };

    const handleSave = (yearToSave: number) => {
        if (editingYear === null) return;
        const newAchievements = iku.achievements.map(ach => 
            ach.year === yearToSave ? { 
                ...ach, 
                value: editValues.value === "" ? null : Number(editValues.value),
                numerator: editValues.numerator === "" ? null : Number(editValues.numerator),
                denominator: editValues.denominator === "" ? null : Number(editValues.denominator),
                description: editValues.description === "" ? null : editValues.description,
                numeratorDescription: editValues.numeratorDescription === "" ? null : editValues.numeratorDescription,
                denominatorDescription: editValues.denominatorDescription === "" ? null : editValues.denominatorDescription,
            } : ach
        );
        onUpdate({ ...iku, achievements: newAchievements });
        handleCancel();
    };
    
     const handleInputChange = (field: keyof typeof editValues, inputValue: string) => {
        setEditValues(prev => ({ ...prev, [field]: inputValue }));
    };

    const getPerformanceColorClass = (percentage: number | null) => {
        if (percentage === null || isNaN(percentage)) return 'bg-muted/50';
        if (percentage >= 100) return 'bg-green-500/20';
        if (percentage >= 90) return 'bg-yellow-500/20';
        return 'bg-red-500/20';
    };
    
    return (
        <div className="space-y-2">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Tahun</TableHead>
                        <TableHead>Target</TableHead>
                        <TableHead>Realisasi</TableHead>
                        {hasNumeratorOrDenominator && <TableHead>{iku.numeratorLabel || 'Pembilang'}</TableHead>}
                        {hasNumeratorOrDenominator && <TableHead>{iku.denominatorLabel || 'Penyebut'}</TableHead>}
                        <TableHead>Capaian</TableHead>
                        {!hasNumeratorOrDenominator && <TableHead className="w-[25%]">Keterangan</TableHead>}
                        {isAdmin && <TableHead className="text-right w-[100px]">Aksi</TableHead>}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {iku.targets.map(targetItem => {
                        const achievement = iku.achievements.find(a => a.year === targetItem.year);
                        const targetValue = targetItem.value;
                        const achValue = achievement?.value;
                        const isCurrentlyEditing = editingYear === targetItem.year;

                        let percentage: number | null = null;
                        if (achValue !== null && achValue !== undefined && targetValue !== null && targetValue !== undefined && targetValue > 0) {
                            percentage = (achValue / targetValue) * 100;
                        }

                        return (
                            <TableRow key={targetItem.year} className={cn("align-top", getPerformanceColorClass(percentage))}>
                                <TableCell>{targetItem.year}</TableCell>
                                <TableCell>{targetValue?.toLocaleString() ?? '-'}</TableCell>
                                {isCurrentlyEditing ? (
                                    <>
                                        <TableCell>
                                            <Input
                                                type="number"
                                                step="any"
                                                value={editValues.value}
                                                onChange={(e) => handleInputChange('value', e.target.value)}
                                                className="h-8"
                                                placeholder="Realisasi"
                                                autoFocus
                                            />
                                        </TableCell>
                                        {hasNumeratorOrDenominator && (
                                            <>
                                                <TableCell>
                                                    <Input
                                                        type="number"
                                                        step="any"
                                                        value={editValues.numerator}
                                                        onChange={(e) => handleInputChange('numerator', e.target.value)}
                                                        className="h-8"
                                                        placeholder={iku.numeratorLabel || "Pembilang"}
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <Input
                                                        type="number"
                                                        step="any"
                                                        value={editValues.denominator}
                                                        onChange={(e) => handleInputChange('denominator', e.target.value)}
                                                        className="h-8"
                                                        placeholder={iku.denominatorLabel || "Penyebut"}
                                                    />
                                                </TableCell>
                                            </>
                                        )}
                                        <TableCell>{percentage !== null ? `${percentage.toFixed(2)}%` : '-'}</TableCell>
                                        {!hasNumeratorOrDenominator && (
                                            <TableCell className="space-y-2">
                                                <Textarea
                                                    value={editValues.description}
                                                    onChange={(e) => handleInputChange('description', e.target.value)}
                                                    className="min-h-[32px]"
                                                    placeholder="Keterangan Realisasi"
                                                    rows={1}
                                                />
                                            </TableCell>
                                        )}
                                        {hasNumeratorOrDenominator && (
                                            <TableCell className="space-y-2" colSpan={isAdmin ? 1 : 2}>
                                                <Textarea
                                                    value={editValues.numeratorDescription}
                                                    onChange={(e) => handleInputChange('numeratorDescription', e.target.value)}
                                                    className="min-h-[32px]"
                                                    placeholder={`Ket. ${iku.numeratorLabel || 'Pembilang'}`}
                                                    rows={1}
                                                />
                                                <Textarea
                                                    value={editValues.denominatorDescription}
                                                    onChange={(e) => handleInputChange('denominatorDescription', e.target.value)}
                                                    className="min-h-[32px]"
                                                    placeholder={`Ket. ${iku.denominatorLabel || 'Penyebut'}`}
                                                    rows={1}
                                                />
                                            </TableCell>
                                        )}
                                    </>
                                ) : (
                                     <>
                                        <TableCell>{achValue?.toLocaleString() ?? '-'}</TableCell>
                                        {hasNumeratorOrDenominator && (
                                            <TableCell>
                                                {achievement?.numerator?.toLocaleString() ?? '-'}
                                                {achievement?.numeratorDescription && <p className="text-xs text-muted-foreground mt-1 pt-1 border-t">{achievement.numeratorDescription}</p>}
                                            </TableCell>
                                        )}
                                        {hasNumeratorOrDenominator && (
                                            <TableCell>
                                                {achievement?.denominator?.toLocaleString() ?? '-'}
                                                {achievement?.denominatorDescription && <p className="text-xs text-muted-foreground mt-1 pt-1 border-t">{achievement.denominatorDescription}</p>}
                                            </TableCell>
                                        )}
                                        <TableCell>{percentage !== null ? `${percentage.toFixed(2)}%` : '-'}</TableCell>
                                        {!hasNumeratorOrDenominator && (
                                            <TableCell className="text-xs">
                                                <p>{achievement?.description ?? '-'}</p>
                                            </TableCell>
                                        )}
                                    </>
                                )}
                               
                                {isAdmin && (
                                    <TableCell className="text-right">
                                        {isCurrentlyEditing ? (
                                            <div className="flex gap-1 justify-end">
                                                <Button size="icon" className="h-8 w-8" onClick={() => handleSave(targetItem.year)}><Save className="h-4 w-4" /></Button>
                                                <Button size="icon" variant="ghost" className="h-8 w-8" onClick={handleCancel}><X className="h-4 w-4" /></Button>
                                            </div>
                                        ) : (
                                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(targetItem.year, achievement)}>
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                        )}
                                    </TableCell>
                                )}
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </div>
    );
};


export function IkuCard({ iku, isAdmin, onUpdate, onDelete, pageType = "indikator" }: { iku: IKUData; isAdmin: boolean; onUpdate: (data: IKUData) => void; onDelete: (id: string) => void; pageType?: "indikator" | "progres" }) {
    const { toast } = useToast();
    const [allTujuan, setAllTujuan] = useState<TujuanData[]>([]);
    const [allSasaran, setAllSasaran] = useState<SasaranData[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchParents = async () => {
            setLoading(true);
            const [tujuan, sasaran] = await Promise.all([getTujuanData(), getSasaranData()]);
            setAllTujuan(tujuan);
            setAllSasaran(sasaran);
            setLoading(false);
        };
        fetchParents();
    }, []);

    const parentDescription = useMemo(() => {
        if (loading) return "Memuat...";
        if (iku.level === 'tujuan') {
            return allTujuan.find(t => t.id === iku.parentId)?.description;
        }
        return allSasaran.find(s => s.id === iku.parentId)?.description;
    }, [iku, allTujuan, allSasaran, loading]);


    const handleDelete = () => {
        onDelete(iku.id);
        toast({
            title: "IKU Dihapus",
            description: `Indikator "${iku.indicator}" telah berhasil dihapus.`,
        });
    }

    const cardColorClass = iku.level === 'tujuan'
        ? 'border-blue-500/50'
        : 'border-green-500/50';

    return (
        <Card className={cn("flex flex-col", cardColorClass)}>
            <CardHeader>
                <div className="flex justify-between items-start gap-2">
                    <div className="flex-1 space-y-1">
                         {parentDescription && (
                            <CardDescription className="font-semibold text-muted-foreground">
                                {parentDescription}
                            </CardDescription>
                         )}
                        <CardTitle className="text-xl font-headline leading-tight">{iku.indicator}</CardTitle>
                         <CardDescription>
                            <strong>Satuan:</strong> {iku.unit} | <strong>Penanggung Jawab:</strong> {iku.penanggungJawab} | <strong>Sumber Data:</strong> {iku.dataSource}
                         </CardDescription>
                         <CardDescription>
                            <strong>Formulasi/Detail Perhitungan:</strong> {iku.formula}
                        </CardDescription>
                    </div>
                    {isAdmin && pageType === 'indikator' && (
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
            <CardContent className="flex-grow space-y-6">
                {pageType === 'progres' && <IkuPerformanceChart iku={iku} />}
                
                {pageType === 'indikator' && <IkuDetailsTable iku={iku} />}
                {pageType === 'progres' && <IkuRealisasiTable iku={iku} onUpdate={onUpdate} isAdmin={isAdmin}/>}
            </CardContent>
        </Card>
    );
}
