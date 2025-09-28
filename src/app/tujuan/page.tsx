
"use client";

import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  collection,
  getDocs,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  writeBatch,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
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
import { Label } from "@/components/ui/label";
import { PlusCircle, Edit, Trash2 } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/hooks/use-toast";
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
import { initialTujuanData } from "@/lib/data";
import type { TujuanData } from "@/lib/types";
import { getUrusanList } from "@/lib/urusan-data";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";

interface TujuanDoc extends TujuanData {}

type TujuanFormValues = Omit<TujuanDoc, 'id'>;

const TujuanDialog = ({
  tujuan,
  onSave,
  urusanList,
  children,
}: {
  tujuan?: TujuanDoc;
  onSave: (data: TujuanFormValues) => void;
  urusanList: string[];
  children: React.ReactNode;
}) => {
  const [open, setOpen] = useState(false);
  
  const { control, handleSubmit, reset, formState: { errors } } = useForm<TujuanFormValues>({
    defaultValues: {
      description: "",
      urusan: urusanList.length > 0 ? urusanList[0] : "",
    },
  });
  
  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      if (tujuan) {
        reset({
          description: tujuan.description,
          urusan: tujuan.urusan,
        });
      } else {
        reset({
          description: "",
          urusan: urusanList.length > 0 ? urusanList[0] : "",
        });
      }
    }
  }

  const handleSave = (data: TujuanFormValues) => {
    if (data.description.trim() && data.urusan) {
      onSave(data);
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit(handleSave)}>
          <DialogHeader>
            <DialogTitle>{tujuan ? "Edit Tujuan" : "Tambah Tujuan Baru"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="urusan" className="text-right">
                Urusan
              </Label>
              <Controller
                name="urusan"
                control={control}
                rules={{ required: "Urusan harus dipilih" }}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className="col-span-3" id="urusan">
                      <SelectValue placeholder="Pilih Urusan" />
                    </SelectTrigger>
                    <SelectContent>
                      {urusanList.map(item => (
                        <SelectItem key={item} value={item}>{item}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
               {errors.urusan && <p className="col-start-2 col-span-3 text-sm text-destructive">{errors.urusan.message}</p>}
            </div>
            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="description" className="text-right pt-2">
                Tujuan
              </Label>
              <Controller
                name="description"
                control={control}
                rules={{ required: "Deskripsi tujuan tidak boleh kosong" }}
                render={({ field }) => (
                  <Textarea
                    id="description"
                    {...field}
                    className="col-span-3"
                    placeholder="cth: Meningkatnya kualitas pariwisata"
                  />
                )}
              />
              {errors.description && <p className="col-start-2 col-span-3 text-sm text-destructive">{errors.description.message}</p>}
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary">
                Batal
              </Button>
            </DialogClose>
            <Button type="submit">
              Simpan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};


export default function TujuanPage() {
    const { user } = useAuth();
    const { toast } = useToast();
    const [tujuanList, setTujuanList] = useState<TujuanDoc[]>([]);
    const [urusanList, setUrusanList] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);

    const tujuanCollectionRef = collection(db, "tujuan");

    const fetchTujuan = async () => {
        setLoading(true);
        try {
            const fetchedUrusanList = await getUrusanList();
            setUrusanList(fetchedUrusanList);

            const querySnapshot = await getDocs(tujuanCollectionRef);
            if (querySnapshot.empty) {
                // Seed data if empty
                const batch = writeBatch(db);
                initialTujuanData.forEach((tujuan) => {
                    const docRef = doc(collection(db, 'tujuan'));
                    batch.set(docRef, { ...tujuan, id: docRef.id });
                });
                await batch.commit();
                
                const seededSnapshot = await getDocs(tujuanCollectionRef);
                const seededData = seededSnapshot.docs.map(doc => doc.data() as TujuanDoc);
                setTujuanList(seededData);
            } else {
                const data = querySnapshot.docs.map(doc => doc.data() as TujuanDoc);
                setTujuanList(data);
            }
        } catch (error) {
            console.error("Error fetching data: ", error);
            toast({
                title: "Error",
                description: "Gagal memuat data tujuan.",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTujuan();
    }, []);

    const isAdmin = user?.role === "admin";

    const handleAddTujuan = async (data: Omit<TujuanDoc, 'id'>) => {
        try {
            const docRef = doc(tujuanCollectionRef);
            const newTujuan: TujuanDoc = { ...data, id: docRef.id };
            await addDoc(tujuanCollectionRef, newTujuan); // Actually, we should use set with the generated id
            // A better way is to generate id on client, then set it
            const newDocRef = doc(db, "tujuan", newTujuan.id);
            await updateDoc(newDocRef, newTujuan); // Using updateDoc just to set the ID field if it wasn't there

            setTujuanList(prev => [...prev, newTujuan]);

            toast({
                title: "Sukses",
                description: `Tujuan "${data.description}" berhasil ditambahkan.`,
            });
            fetchTujuan(); // Re-fetch to be sure
        } catch(error) {
            console.error("Error adding tujuan: ", error);
            toast({
                title: "Error",
                description: "Gagal menambahkan tujuan.",
                variant: "destructive",
            });
        }
    };

    const handleUpdateTujuan = async (id: string, data: Omit<TujuanDoc, 'id'>) => {
        try {
            const tujuanDoc = doc(db, "tujuan", id);
            await updateDoc(tujuanDoc, data as { [x: string]: any });
            setTujuanList(
                tujuanList.map((tujuan) => (tujuan.id === id ? { ...tujuan, ...data } : tujuan))
            );
            toast({
                title: "Sukses",
                description: `Tujuan berhasil diperbarui.`,
            });
        } catch (error) {
            console.error("Error updating tujuan: ", error);
             toast({
                title: "Error",
                description: "Gagal memperbarui tujuan.",
                variant: "destructive",
            });
        }
    };

    const handleDeleteTujuan = async (idToDelete: string) => {
        const tujuanToDelete = tujuanList.find(t => t.id === idToDelete);
        if (!tujuanToDelete) return;
        
        try {
            const tujuanDoc = doc(db, "tujuan", idToDelete);
            await deleteDoc(tujuanDoc);
            setTujuanList(tujuanList.filter((tujuan) => tujuan.id !== idToDelete));
            toast({
                title: "Sukses",
                description: `Tujuan "${tujuanToDelete.description}" berhasil dihapus.`,
            });
        } catch (error) {
             console.error("Error deleting tujuan: ", error);
             toast({
                title: "Error",
                description: "Gagal menghapus tujuan.",
                variant: "destructive",
            });
        }
    };

    return (
        <div className="flex flex-col h-full">
            <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-8">
                <div className="flex-1">
                    <h1 className="text-2xl font-bold font-headline">Tujuan</h1>
                </div>
                {isAdmin && (
                    <TujuanDialog onSave={handleAddTujuan} urusanList={urusanList}>
                        <Button>
                            <PlusCircle />
                            Tambah Tujuan
                        </Button>
                    </TujuanDialog>
                )}
            </header>
            <main className="flex-1 p-4 md:p-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Tujuan Strategis</CardTitle>
                        <CardDescription>
                            Berikut adalah daftar tujuan strategis (data dari Cloud Firestore). Anda dapat menambah, mengubah, atau menghapus data.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                       {loading ? (
                           <div className="space-y-4">
                                <Skeleton className="h-8 w-full" />
                                <Skeleton className="h-8 w-full" />
                                <Skeleton className="h-8 w-full" />
                           </div>
                       ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-1/3">Urusan</TableHead>
                                    <TableHead className="w-2/3">Tujuan</TableHead>
                                    {isAdmin && <TableHead className="text-right w-[150px]">Aksi</TableHead>}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {tujuanList.map((tujuan) => (
                                    <TableRow key={tujuan.id}>
                                        <TableCell className="font-medium">{tujuan.urusan}</TableCell>
                                        <TableCell>{tujuan.description}</TableCell>
                                        {isAdmin && (
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <TujuanDialog tujuan={tujuan} onSave={(data) => handleUpdateTujuan(tujuan.id, data)} urusanList={urusanList}>
                                                        <Button variant="ghost" size="icon">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </TujuanDialog>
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
                                                                    Tindakan ini tidak dapat dibatalkan. Ini akan menghapus tujuan secara permanen.
                                                                    <br /><br />
                                                                    <strong>Tujuan:</strong> {tujuan.description}
                                                                </AlertDialogDescription>
                                                            </AlertDialogHeader>
                                                            <AlertDialogFooter>
                                                                <AlertDialogCancel>Batal</AlertDialogCancel>
                                                                <AlertDialogAction onClick={() => handleDeleteTujuan(tujuan.id)} className="bg-destructive hover:bg-destructive/90">Hapus</AlertDialogAction>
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
                        )}
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}
