
"use client";

import { useState, useEffect } from "react";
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
import { initialBidangList } from "@/lib/bidang-data";
import { Skeleton } from "@/components/ui/skeleton";

interface BidangDoc {
  id: string;
  name: string;
}

const BidangDialog = ({
  bidang,
  onSave,
  children,
}: {
  bidang?: BidangDoc;
  onSave: (name: string) => Promise<void>;
  children: React.ReactNode;
}) => {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(bidang?.name || "");

  useEffect(() => {
    if (open) {
      setName(bidang?.name || "");
    }
  }, [open, bidang]);

  const handleSave = async () => {
    if (name.trim()) {
      await onSave(name.trim());
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{bidang ? "Edit Bidang/Bagian" : "Tambah Bidang/Bagian Baru"}</DialogTitle>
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
              placeholder="cth: Sekretariat"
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

export default function BidangPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [bidangList, setBidangList] = useState<BidangDoc[]>([]);
  const [loading, setLoading] = useState(true);

  const bidangCollectionRef = collection(db, "bidang");

  const fetchBidang = async () => {
    setLoading(true);
    try {
      const querySnapshot = await getDocs(bidangCollectionRef);
      if (querySnapshot.empty) {
        const batch = writeBatch(db);
        initialBidangList.forEach((name) => {
          const docRef = doc(bidangCollectionRef);
          batch.set(docRef, { name });
        });
        await batch.commit();
        
        const seededSnapshot = await getDocs(bidangCollectionRef);
        const seededData = seededSnapshot.docs.map((doc) => ({
          id: doc.id,
          name: doc.data().name,
        }));
        setBidangList(seededData);
      } else {
        const data = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          name: doc.data().name,
        }));
        setBidangList(data);
      }
    } catch (error) {
      console.error("Error fetching bidang: ", error);
      toast({
        title: "Error",
        description: "Gagal memuat data bidang. Pastikan aturan Firestore sudah benar.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    fetchBidang();
  }, []);
  
  const isAdmin = user?.role === "admin";

  const handleAddBidang = async (name: string) => {
    try {
      const q = query(bidangCollectionRef, where("name", "==", name));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        toast({
            title: "Gagal Menambah",
            description: `Bidang "${name}" sudah ada.`,
            variant: "destructive",
        });
        return;
      }
      
      const docRef = await addDoc(bidangCollectionRef, { name });
      setBidangList([...bidangList, { id: docRef.id, name }]);
      toast({
        title: "Sukses",
        description: `Bidang "${name}" berhasil ditambahkan.`,
      });
    } catch (error) {
      console.error("Error adding bidang: ", error);
      toast({
        title: "Error",
        description: "Gagal menambahkan bidang.",
        variant: "destructive",
      });
    }
  };

  const handleUpdateBidang = async (id: string, newName: string) => {
     try {
       const q = query(bidangCollectionRef, where("name", "==", newName));
       const querySnapshot = await getDocs(q);
       const isDuplicate = !querySnapshot.empty && querySnapshot.docs.some(doc => doc.id !== id);

       if (isDuplicate) {
         toast({
           title: "Gagal Memperbarui",
           description: `Bidang "${newName}" sudah ada.`,
           variant: "destructive",
         });
         return;
       }

      const bidangDoc = doc(db, "bidang", id);
      await updateDoc(bidangDoc, { name: newName });
      setBidangList(
        bidangList.map((bidang) => (bidang.id === id ? { ...bidang, name: newName } : bidang))
      );
      toast({
        title: "Sukses",
        description: `Bidang berhasil diperbarui menjadi "${newName}".`,
      });
     } catch(error) {
        console.error("Error updating bidang: ", error);
        toast({
            title: "Error",
            description: "Gagal memperbarui bidang.",
            variant: "destructive",
        });
     }
  };

  const handleDeleteBidang = async (idToDelete: string, name: string) => {
    try {
      const bidangDoc = doc(db, "bidang", idToDelete);
      await deleteDoc(bidangDoc);
      setBidangList(bidangList.filter((bidang) => bidang.id !== idToDelete));
      toast({
        title: "Sukses",
        description: `Bidang "${name}" berhasil dihapus.`,
      });
    } catch (error) {
       console.error("Error deleting bidang: ", error);
       toast({
            title: "Error",
            description: "Gagal menghapus bidang.",
            variant: "destructive",
        });
    }
  };
  
  return (
    <div className="flex flex-col h-full">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-8">
        <div className="flex-1">
            <h1 className="text-2xl font-bold font-headline">Bidang/Bagian</h1>
        </div>
        {isAdmin && (
            <BidangDialog onSave={handleAddBidang}>
                <Button>
                    <PlusCircle />
                    Tambah Bidang
                </Button>
            </BidangDialog>
        )}
      </header>
      <main className="flex-1 p-4 md:p-8">
        <Card>
          <CardHeader>
            <CardTitle>Daftar Bidang/Bagian Penanggung Jawab</CardTitle>
            <CardDescription>
                Berikut adalah daftar bidang/bagian yang dapat dipilih sebagai penanggung jawab IKU (data dari Cloud Firestore).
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
                  <TableHead>Nama Bidang/Bagian</TableHead>
                  {isAdmin && <TableHead className="text-right w-[150px]">Aksi</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {bidangList.map((bidang) => (
                  <TableRow key={bidang.id}>
                    <TableCell className="font-medium">{bidang.name}</TableCell>
                    {isAdmin && (
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                            <BidangDialog bidang={bidang} onSave={(newName) => handleUpdateBidang(bidang.id, newName)}>
                                <Button variant="ghost" size="icon">
                                    <Edit className="h-4 w-4" />
                                </Button>
                            </BidangDialog>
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
                                            Tindakan ini tidak dapat dibatalkan. Ini akan menghapus bidang/bagian secara permanen.
                                            <br/><br/>
                                            <strong>Bidang:</strong> {bidang.name}
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Batal</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleDeleteBidang(bidang.id, bidang.name)} className="bg-destructive hover:bg-destructive/90">Hapus</AlertDialogAction>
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

    