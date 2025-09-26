
"use client";
import React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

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
import type { IKUData } from "@/lib/types";
import { Textarea } from "../ui/textarea";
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
  })).min(1),
});

type IkuFormValues = z.infer<typeof ikuSchema>;

interface HeaderProps {
  isAdmin: boolean;
  addIku: (newIku: Omit<IKUData, 'id'>) => void;
}

export function Header({ isAdmin, addIku }: HeaderProps) {
  const [open, setOpen] = React.useState(false);
  const currentYear = new Date().getFullYear();
  const urusanList = getUrusanList();
  const tujuanData = getTujuanData();
  const sasaranData = getSasaranData();
  const bidangList = getBidangList();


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
      targets: Array.from({ length: 5 }, (_, i) => ({ year: currentYear + i, value: null, numerator: null, denominator: null })),
    },
  });

  const startYear = form.watch("startYear");
  const planningPeriod = form.watch("planningPeriod");
  const level = form.watch("level");
  const urusan = form.watch("urusan");

  const filteredTujuan = React.useMemo(() => tujuanData.filter(t => t.urusan === urusan), [urusan, tujuanData]);
  const filteredSasaran = React.useMemo(() => {
    const tujuanIdsForUrusan = filteredTujuan.map(t => t.id);
    return sasaranData.filter(s => tujuanIdsForUrusan.includes(s.tujuanId));
  }, [filteredTujuan, sasaranData]);

  React.useEffect(() => {
    const period = planningPeriod && planningPeriod > 0 ? planningPeriod : 5;
    if (startYear && !isNaN(startYear)) {
      form.setValue('targets', Array.from({ length: period }, (_, i) => ({ year: startYear + i, value: null, numerator: null, denominator: null })));
    }
  }, [startYear, planningPeriod, form]);

  // Reset parentId if urusan or level changes and the current parentId is no longer valid
  React.useEffect(() => {
    form.setValue('parentId', '');
  }, [urusan, level, form]);

  const onSubmit = (values: IkuFormValues) => {
    const allSasaran = getSasaranData();
    const strategicGoal = values.level === 'sasaran' 
        ? allSasaran.find(s => s.id === values.parentId)?.description 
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
      achievements: values.targets.map(t => ({ year: t.year, value: null, numerator: null, denominator: null })),
    };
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
        targets: Array.from({ length: 5 }, (_, i) => ({ year: currentYear + i, value: null, numerator: null, denominator: null })),
    });
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-8">
      <div className="flex-1">
        <h1 className="text-2xl font-bold font-headline">Indikator Kinerja</h1>
        <p className="text-muted-foreground">
          Dinas Pariwisata dan Kebudayaan Kabupaten Kebumen
        </p>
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
            <DialogContent className="sm:max-w-[800px]">
              <DialogHeader>
                <DialogTitle>Tambah Indikator Kinerja Utama</DialogTitle>
                <DialogDescription>
                  Isi detail IKU, tahun awal, dan target tahunan.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto pr-6">
                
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
                          {urusanList.map(urusan => (
                            <SelectItem key={urusan} value={urusan}>{urusan}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
                {form.formState.errors.urusan && <p className="col-start-2 col-span-3 text-sm text-destructive">{form.formState.errors.urusan.message}</p>}

                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="level" className="text-right">Level</Label>
                  <Controller
                    control={form.control}
                    name="level"
                    render={({ field }) => (
                      <Select onValueChange={(value) => { field.onChange(value); form.setValue('parentId', ''); }} defaultValue={field.value}>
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
                {form.formState.errors.level && <p className="col-start-2 col-span-3 text-sm text-destructive">{form.formState.errors.level.message}</p>}

                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="parentId" className="text-right">
                    {level === 'tujuan' ? 'Tujuan' : 'Sasaran'}
                  </Label>
                  <Controller
                    control={form.control}
                    name="parentId"
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger className="col-span-3">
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
                </div>
                {form.formState.errors.parentId && <p className="col-start-2 col-span-3 text-sm text-destructive">{form.formState.errors.parentId.message}</p>}
                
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
                  <Label htmlFor="penanggungJawab" className="text-right">Penanggung Jawab</Label>
                   <Controller
                    control={form.control}
                    name="penanggungJawab"
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <SelectTrigger className="col-span-3">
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
                </div>
                {form.formState.errors.penanggungJawab && <p className="col-start-2 col-span-3 text-sm text-destructive">{form.formState.errors.penanggungJawab.message}</p>}
                
                <div className="grid grid-cols-4 items-start gap-4">
                  <Label htmlFor="dataSource" className="text-right pt-2">Sumber Data</Label>
                  <Input id="dataSource" {...form.register("dataSource")} className="col-span-3" />
                </div>
                {form.formState.errors.dataSource && <p className="col-start-2 col-span-3 text-sm text-destructive">{form.formState.errors.dataSource.message}</p>}

                <div className="grid grid-cols-4 items-start gap-4">
                  <Label htmlFor="formula" className="text-right pt-2">Formulasi/Detail Perhitungan</Label>
                  <Textarea id="formula" {...form.register("formula")} className="col-span-3" />
                </div>
                {form.formState.errors.formula && <p className="col-start-2 col-span-3 text-sm text-destructive">{form.formState.errors.formula.message}</p>}

                 <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="numeratorLabel" className="text-right">Label Pembilang</Label>
                  <Input id="numeratorLabel" {...form.register("numeratorLabel")} className="col-span-3" placeholder="Opsional, cth: Jumlah Kunjungan" />
                </div>
                 <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="denominatorLabel" className="text-right">Label Penyebut</Label>
                  <Input id="denominatorLabel" {...form.register("denominatorLabel")} className="col-span-3" placeholder="Opsional, cth: Total Populasi" />
                </div>

                <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right">Periode</Label>
                    <div className="col-span-3 grid grid-cols-3 gap-2">
                        <div className="space-y-1 col-span-2">
                             <Label htmlFor="startYear" className="text-xs">Tahun Awal</Label>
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
                                        className="col-span-1"
                                    />
                                )}
                            />
                        </div>
                         <div className="space-y-1 col-span-1">
                             <Label htmlFor="planningPeriod" className="text-xs">Periode (Tahun)</Label>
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
                        </div>
                    </div>
                </div>
                {form.formState.errors.startYear && <p className="col-start-2 col-span-3 text-sm text-destructive">{form.formState.errors.startYear.message}</p>}
                {form.formState.errors.planningPeriod && <p className="col-start-2 col-span-3 text-sm text-destructive">{form.formState.errors.planningPeriod.message}</p>}


                <div className="col-span-4 mt-4">
                  <Label>Target Tahunan</Label>
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
                    {form.getValues('targets').map((target, index) => (
                      <div key={index} className="p-3 border rounded-md space-y-2">
                        <Label htmlFor={`target-${target.year}`}>{target.year}</Label>
                        <Controller
                            control={form.control}
                            name={`targets.${index}.value`}
                            render={({ field }) => (
                                <Input
                                    id={`target-value-${target.year}`}
                                    type="number"
                                    placeholder="Target"
                                    value={field.value === null ? '' : field.value}
                                    onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))}
                                />
                            )}
                        />
                        <div className="flex gap-2">
                             <Controller
                                control={form.control}
                                name={`targets.${index}.numerator`}
                                render={({ field }) => (
                                    <Input
                                        id={`target-numerator-${target.year}`}
                                        type="number"
                                        placeholder="Pembilang"
                                        value={field.value === null ? '' : field.value}
                                        onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))}
                                    />
                                )}
                            />
                             <Controller
                                control={form.control}
                                name={`targets.${index}.denominator`}
                                render={({ field }) => (
                                    <Input
                                        id={`target-denominator-${target.year}`}
                                        type="number"
                                        placeholder="Penyebut"
                                        value={field.value === null ? '' : field.value}
                                        onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))}
                                    />
                                )}
                            />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <DialogFooter className="mt-4 sticky bottom-0 bg-background py-4">
                  <DialogClose asChild>
                    <Button type="button" variant="secondary">Batal</Button>
                  </DialogClose>
                  <Button type="submit">Simpan IKU</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </header>
  );
}
