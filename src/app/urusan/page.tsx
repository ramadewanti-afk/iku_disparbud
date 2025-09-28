
"use client";

import { useState, useEffect } from "react";
import {
  collection,
  onSnapshot,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
  getDocs,
  writeBatch,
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
import { Input } from "@/components/ui/input";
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

const initialUrusanList: string[] = ["Pariwisata", "Kebudayaan"];

type UrusanDoc = {
  id: string;
  name: string;
};

const UrusanDialog = ({
  urusan,
  onSave,
  children,
}: {
  urusan?: UrusanDoc;
  onSave: (name: string) => void;
  children: React.ReactNode;
}) => {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(urusan?.name || "");

  useEffect(() => {
    if (open) {
      setName(urusan?.name || "");
    }
  }, [open, urusan]);

  const handleSave = () => {
    if (name.trim()) {
      onSave(name.trim());
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{urusan ? "Edit Urusan" : "Tambah Urusan Baru"}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Nama
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="col-span-3"
              placeholder="cth: Pariwisata"
            />
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="secondary">
              Batal
            </Button>
          </DialogClose>
          <Button type="button" onClick={handleSave}>
            Simpan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default function UrusanPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [urusanList, setUrusanList] = useState<UrusanDoc[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "urusan"));

    const unsubscribe = onSnapshot(
      q,
      async (querySnapshot) => {
        if (querySnapshot.empty) {
          // If the collection is empty, populate it with initial data
          console.log("Collection 'urusan' is empty, populating with initial data...");
          const batch = writeBatch(db);
          initialUrusanList.forEach((name) => {
            const docRef = doc(collection(db, "urusan"));
            batch.set(docRef, { name });
          });
          await batch.commit();
           console.log("Initial data populated for 'urusan'.");
           // The snapshot listener will be re-triggered with the new data
        } else {
          const docs: UrusanDoc[] = [];
          querySnapshot.forEach((doc) => {
            docs.push({ id: doc.id, ...doc.data() } as UrusanDoc);
          });
          setUrusanList(docs);
        }
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching urusan:", error);
        toast({
          title: "Error",
          description: "Gagal mengambil data urusan dari database.",
          variant: "destructive",
        });
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [toast]);
  
  const isAdmin = user?.role === "admin";

  const handleAddUrusan = async (name: string) => {
    if (urusanList.some(u => u.name === name)) {
        toast({
            title: "Gagal Menambah",
            description: `Urusan "${name}" sudah ada.`,
            variant: "destructive",
        });
        return;
    }
    try {
      await addDoc(collection(db, "urusan"), { name });
      toast({
        title: "Sukses",
        description: `Urusan "${name}" berhasil ditambahkan.`,
      });
    } catch (error) {
      console.error("Error adding document: ", error);
      toast({
        title: "Error",
        description: "Gagal menambahkan urusan baru.",
        variant: "destructive",
      });
    }
  };

  const handleUpdateUrusan = async (id: string, newName: string) => {
     if (urusanList.some(u => u.name === newName && u.id !== id)) {
        toast({
            title: "Gagal Memperbarui",
            description: `Urusan "${newName}" sudah ada.`,
            variant: "destructive",
        });
        return;
    }
    try {
      const docRef = doc(db, "urusan", id);
      await updateDoc(docRef, { name: newName });
      toast({
        title: "Sukses",
        description: `Urusan berhasil diperbarui.`,
      });
    } catch (error) {
       console.error("Error updating document: ", error);
       toast({
        title: "Error",
        description: "Gagal memperbarui urusan.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteUrusan = async (id: string) => {
     try {
      await deleteDoc(doc(db, "urusan", id));
      toast({
        title: "Sukses",
        description: `Urusan berhasil dihapus.`,
      });
    } catch (error) {
       console.error("Error deleting document: ", error);
       toast({
        title: "Error",
        description: "Gagal menghapus urusan.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex flex-col h-full">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-8">
        <div className="flex-1">
            <h1 className="text-2xl font-bold font-headline">Urusan</h1>
        </div>
        {isAdmin && (
            <UrusanDialog onSave={handleAddUrusan}>
                <Button>
                    <PlusCircle />
                    Tambah Urusan
                </Button>
            </UrusanDialog>
        )}
      </header>
      <main className="flex-1 p-4 md:p-8">
        <Card>
          <CardHeader>
            <CardTitle>Daftar Urusan Pemerintahan</CardTitle>
            <CardDescription>
                Berikut adalah daftar urusan yang dikelola, kini tersimpan di Cloud Firestore.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p>Memuat data urusan...</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama Urusan</TableHead>
                    {isAdmin && <TableHead className="text-right w-[150px]">Aksi</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {urusanList.map((urusan) => (
                    <TableRow key={urusan.id}>
                      <TableCell className="font-medium">{urusan.name}</TableCell>
                      {isAdmin && (
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                              <UrusanDialog urusan={urusan} onSave={(newName) => handleUpdateUrusan(urusan.id, newName)}>
                                  <Button variant="ghost" size="icon">
                                      <Edit className="h-4 w-4" />
                                  </Button>
                              </UrusanDialog>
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
                                              Tindakan ini tidak dapat dibatalkan. Ini akan menghapus urusan secara permanen.
                                              <br/><br/>
                                              <strong>Urusan:</strong> {urusan.name}
                                          </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                          <AlertDialogCancel>Batal</AlertDialogCancel>
                                          <AlertDialogAction onClick={() => handleDeleteUrusan(urusan.id)} className="bg-destructive hover:bg-destructive/90">Hapus</AlertDialogAction>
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
