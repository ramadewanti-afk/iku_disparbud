"use client";

import { useState, useEffect } from 'react';
import { useForm, Controller } from "react-hook-form";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlusCircle, Edit, Trash2 } from "lucide-react";

import { useAuth } from "@/context/auth-context";
import { useToast } from "@/hooks/use-toast";
import type { SasaranData, TujuanData } from "@/lib/types";
import { getSasaranData, initialSasaranData } from '@/lib/sasaran-data';
import { getTujuanData } from '@/lib/tujuan-data';

type SasaranFormValues = Omit<SasaranData, 'id'>;

const SasaranDialog = ({
  sasaran,
  onSave,
  children,
  tujuanList,
}: {
  sasaran?: SasaranData;
  onSave: (data: SasaranFormValues) => void;
  children: React.ReactNode;
  tujuanList: TujuanData[];
}) => {
  const [open, setOpen] = useState(false);
  const { control, handleSubmit, reset, formState: { errors } } = useForm<SasaranFormValues>({
    defaultValues: {
      tujuanId: "",
      description: "",
    },
  });

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      if (sasaran) {
        reset({
          tujuanId: sasaran.tujuanId,
          description: sasaran.description,
        });
      } else {
        reset({
          tujuanId: tujuanList.length > 0 ? tujuanList[0].id : "",
          description: "",
        });
      }
    }
  };

  const handleSave = (data: SasaranFormValues) => {
    onSave(data);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit(handleSave)}>
          <DialogHeader>
            <DialogTitle>{sasaran ? "Edit Sasaran" : "Tambah Sasaran Baru"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="tujuanId" className="text-right">
                Tujuan
              </Label>
              <Controller
                name="tujuanId"
                control={control}
                rules={{ required: "Tujuan harus dipilih" }}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className="col-span-3" id="tujuanId">
                      <SelectValue placeholder="Pilih Tujuan" />
                    </SelectTrigger>
                    <SelectContent>
                      {tujuanList.map(tujuan => (
                        <SelectItem key={tujuan.id} value={tujuan.id}>{tujuan.description}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.tujuanId && <p className="col-start-2 col-span-3 text-sm text-destructive">{errors.tujuanId.message}</p>}
            </div>
            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="description" className="text-right pt-2">
                Sasaran
              </Label>
              <Controller
                name="description"
                control={control}
                rules={{ required: "Deskripsi sasaran tidak boleh kosong" }}
                render={({ field }) => (
                  <Textarea
                    id="description"
                    {...field}
                    className="col-span-3"
                    placeholder="cth: Meningkatnya Kunjungan Wisatawan"
                  />
                )}
              />
              {errors.description && <p className="col-start-2 col-span-3 text-sm text-destructive">{errors.description.message}</p>}
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary">Batal</Button>
            </DialogClose>
            <Button type="submit">Simpan</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default function SasaranPage() {
    const { user } = useAuth();
    const { toast } = useToast();
    const [sasaranList, setSasaranList] = useState<SasaranData[]>([]);
    const [tujuanList, setTujuanList] = useState<TujuanData[]>([]);
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
        try {
            const storedSasaran = localStorage.getItem('sasaranData');
            setSasaranList(storedSasaran ? JSON.parse(storedSasaran) : initialSasaranData);
            setTujuanList(getTujuanData());
        } catch (error) {
            console.error("Failed to access localStorage", error);
            setSasaranList(initialSasaranData);
            setTujuanList(getTujuanData());
        }
    }, []);

    useEffect(() => {
        if (isClient) {
            try {
                localStorage.setItem('sasaranData', JSON.stringify(sasaranList));
            } catch (error) {
                console.error("Failed to save to localStorage", error);
            }
        }
    }, [sasaranList, isClient]);

    const isAdmin = user?.role === "admin";

    const getTujuanDescription = (tujuanId: string) => {
        const tujuan = tujuanList.find(t => t.id === tujuanId);
        return tujuan ? tujuan.description : "Tujuan tidak ditemukan";
    };

    const handleAddSasaran = (data: SasaranFormValues) => {
        const newSasaran: SasaranData = {
            ...data,
            id: `sasaran-${Date.now()}`,
        };
        setSasaranList([...sasaranList, newSasaran]);
        toast({
            title: "Sukses",
            description: `Sasaran "${data.description}" berhasil ditambahkan.`,
        });
    };

    const handleUpdateSasaran = (id: string, data: SasaranFormValues) => {
        setSasaranList(
            sasaranList.map((sasaran) => (sasaran.id === id ? { ...sasaran, ...data } : sasaran))
        );
        toast({
            title: "Sukses",
            description: `Sasaran berhasil diperbarui.`,
        });
    };

    const handleDeleteSasaran = (idToDelete: string) => {
        const sasaranToDelete = sasaranList.find(t => t.id === idToDelete);
        if (!sasaranToDelete) return;

        setSasaranList(sasaranList.filter((sasaran) => sasaran.id !== idToDelete));
        toast({
            title: "Sukses",
            description: `Sasaran "${sasaranToDelete.description}" berhasil dihapus.`,
        });
    };

    if (!isClient) {
        return null;
    }

    return (
        <div className="flex flex-col h-full">
            <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-8">
                <div className="flex-1">
                    <h1 className="text-2xl font-bold font-headline">Sasaran</h1>
                </div>
                 {isAdmin && (
                    <SasaranDialog onSave={handleAddSasaran} tujuanList={tujuanList}>
                        <Button>
                            <PlusCircle />
                            Tambah Sasaran
                        </Button>
                    </SasaranDialog>
                )}
            </header>
            <main className="flex-1 p-4 md:p-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Sasaran Strategis</CardTitle>
                         <CardDescription>
                            Berikut adalah daftar sasaran strategis. Anda dapat menambah, mengubah, atau menghapus data.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-1/3">Tujuan</TableHead>
                                    <TableHead className="w-2/3">Sasaran</TableHead>
                                    {isAdmin && <TableHead className="text-right w-[150px]">Aksi</TableHead>}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {sasaranList.map((sasaran) => (
                                    <TableRow key={sasaran.id}>
                                        <TableCell className="font-medium align-top">{getTujuanDescription(sasaran.tujuanId)}</TableCell>
                                        <TableCell className="align-top">{sasaran.description}</TableCell>
                                         {isAdmin && (
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <SasaranDialog sasaran={sasaran} onSave={(data) => handleUpdateSasaran(sasaran.id, data)} tujuanList={tujuanList}>
                                                        <Button variant="ghost" size="icon">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </SasaranDialog>
                                                    <AlertDialog>
                                                        <AlertDialogTrigger asChild>
                                                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        </AlertDialogTrigger>
                                                        <AlertDialogContent>
                                                            <AlertDialogHeader>
                                                                <AlertDialogTitle>Anda yakin ingin menghapus?</AlertDialogTitle>
                                                                <AlertDialogDescription>
                                                                    Tindakan ini tidak dapat dibatalkan. Ini akan menghapus sasaran secara permanen.
                                                                    <br /><br />
                                                                    <strong>Sasaran:</strong> {sasaran.description}
                                                                </AlertDialogDescription>
                                                            </AlertDialogHeader>
                                                            <AlertDialogFooter>
                                                                <AlertDialogCancel>Batal</AlertDialogCancel>
                                                                <AlertDialogAction onClick={() => handleDeleteSasaran(sasaran.id)} className="bg-destructive hover:bg-destructive/90">Hapus</AlertDialogAction>
                                                            </AlertDialogFooter>
                                                        </AlertDialogContent>
                                                    </AlertDialog>
                                                </div>
                                            </TableCell>
                                        )}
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
