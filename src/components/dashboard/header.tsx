
"use client";
import React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle } from "lucide-react";
import type { IKUData, AppSettings, TujuanData, SasaranData } from "@/lib/types";
import { Textarea } from "../ui/textarea";
import { getSettings } from "@/lib/settings-data";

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

interface HeaderProps {
  isAdmin: boolean;
  addIku: (newIku: Omit<IKUData, 'id'>) => Promise<void>;
}

export function Header({ isAdmin, addIku }: HeaderProps) {
  const [open, setOpen] = React.useState(false);
  const [settings, setSettings] = React.useState<AppSettings | null>(null);
  const currentYear = new Date().getFullYear();
  
  const [urusanList, setUrusanList] = React.useState<string[]>([]);
  const [tujuanData, setTujuanData] = React.useState<TujuanData[]>([]);
  const [sasaranData, setSasaranData] = React.useState<SasaranData[]>([]);
  const [bidangList, setBidangList] = React.useState<string[]>([]);
  

  React.useEffect(() => {
    const fetchData = async () => {
        try {
            const [urusanSnapshot, tujuanSnapshot, sasaranSnapshot, bidangSnapshot, appSettings] = await Promise.all([
                getDocs(collection(db, "urusan")),
                getDocs(collection(db, "tujuan")),
                getDocs(collection(db, "sasaran")),
                getDocs(collection(db, "bidang")),
                getSettings()
            ]);
            setUrusanList(urusanSnapshot.docs.map(doc => doc.data().name));
            setTujuanData(tujuanSnapshot.docs.map(doc => doc.data() as TujuanData));
            setSasaranData(sasaranSnapshot.docs.map(doc => doc.data() as SasaranData));
            setBidangList(bidangSnapshot.docs.map(doc => doc.data().name));
            setSettings(appSettings);
        } catch (error) {
            console.error("Error fetching data for form: ", error);
        }
    };
    fetchData();
  }, []);


  const form = useForm<IkuFormValues>({
    resolver: zodResolver(ikuSchema),
    defaultValues: {
      level: "sasaran",
      parentId: "",
      indicator: "",
      unit: "",
      dataSource: "",
      formula: "",
      numeratorLabel: "",
      denominatorLabel: "",
      urusan: urusanList.length > 0 ? urusanList[0] : "",
      penanggungJawab: bidangList.length > 0 ? bidangList[0] : "",
      startYear: currentYear,
      planningPeriod: 5,
      targets: Array.from({ length: 5 }, (_, i) => ({ year: currentYear + i, value: null, numerator: null, denominator: null, description: null, numeratorDescription: null, denominatorDescription: null })),
    },
  });

  const startYear = form.watch("startYear");
  const planningPeriod = form.watch("planningPeriod");
  const level = form.watch("level");
  const urusan = form.watch("urusan");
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
    const period = planningPeriod && planningPeriod > 0 ? planningPeriod : 5;
    if (startYear && !isNaN(startYear)) {
      form.setValue('targets', Array.from({ length: period }, (_, i) => ({ year: startYear + i, value: null, numerator: null, denominator: null, description: null, numeratorDescription: null, denominatorDescription: null })));
    }
  }, [startYear, planningPeriod, form]);

  // Reset parentId if urusan or level changes and the current parentId is no longer valid
  React.useEffect(() => {
    form.setValue('parentId', '');
  }, [urusan, level, form]);
  
  React.useEffect(() => {
    if (urusanList.length > 0) form.setValue('urusan', urusanList[0]);
    if (bidangList.length > 0) form.setValue('penanggungJawab', bidangList[0]);
  }, [urusanList, bidangList, form]);


  const onSubmit = (values: IkuFormValues) => {
    const strategicGoal = values.level === 'sasaran' 
        ? sasaranData.find(s => s.id === values.parentId)?.description 
        : undefined;

    const newIku: Omit<IKUData, "id"> = {
      level: values.level,
      parentId: values.parentId,
      strategicGoal: strategicGoal,
      indicator: values.indicator,
      unit: values.unit,
      dataSource: values.dataSource,
      formula: values.formula,
      numeratorLabel: values.numeratorLabel,
      denominatorLabel: values.denominatorLabel,
      urusan: values.urusan,
      penanggungJawab: values.penanggungJawab,
      targets: values.targets,
      achievements: values.targets.map(t => ({ year: t.year, value: null, numerator: null, denominator: null, description: null, numeratorDescription: null, denominatorDescription: null })),
    };

    if (newIku.strategicGoal === undefined) {
        delete newIku.strategicGoal;
    }

    addIku(newIku);
    form.reset({
        level: "sasaran",
        parentId: "",
        indicator: "",
        unit: "",
        dataSource: "",
        formula: "",
        numeratorLabel: "",
        denominatorLabel: "",
        urusan: urusanList.length > 0 ? urusanList[0] : "",
        penanggungJawab: bidangList.length > 0 ? bidangList[0] : "",
        startYear: currentYear,
        planningPeriod: 5,
        targets: Array.from({ length: 5 }, (_, i) => ({ year: currentYear + i, value: null, numerator: null, denominator: null, description: null, numeratorDescription: null, denominatorDescription: null })),
    });
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-8">
      <div className="flex-1">
        <h1 className="text-2xl font-bold font-headline">Indikator Kinerja</h1>
        {settings && <p className="text-muted-foreground">{settings.dinasName}</p>}
      </div>
      <div className="flex items-center gap-4">
        {isAdmin && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle />
                Tambah IKU
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-3xl">
              <DialogHeader>
                <DialogTitle>Tambah Indikator Kinerja Utama</DialogTitle>
                <DialogDescription>
                  Isi detail IKU, tahun awal, dan target tahunan.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4 max-h-[70vh] overflow-y-auto pr-6">
                
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="urusan">Urusan</Label>
                      <Controller
                        control={form.control}
                        name="urusan"
                        render={({ field }) => (
                          <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih Urusan" />
                            </SelectTrigger>
                            <SelectContent>
                              {urusanList.map(urusan => (
                                <SelectItem key={urusan} value={urusan}>{urusan}</SelectItem>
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
                          <Select onValueChange={(value) => { field.onChange(value); form.setValue('parentId', ''); }} value={field.value}>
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
                      {form.formState.errors.level && <p className="text-sm text-destructive">{form.formState.errors.level.message}</p>}
                    </div>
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

                <div className="grid grid-cols-2 gap-4">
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
                
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="numeratorLabel">Label Pembilang (Opsional)</Label>
                      <Input id="numeratorLabel" {...form.register("numeratorLabel")} placeholder="cth: Jumlah Kunjungan" />
                    </div>
                     <div className="space-y-2">
                      <Label htmlFor="denominatorLabel">Label Penyebut (Opsional)</Label>
                      <Input id="denominatorLabel" {...form.register("denominatorLabel")} placeholder="cth: Total Populasi" />
                    </div>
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
                                    onChange={e => field.onChange(parseInt(e.target.value, 10) || currentYear)}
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
                  <Button type="submit">Tambah IKU</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </header>
  );
}
