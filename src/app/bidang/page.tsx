
"use client";

import { useState, useEffect } from "react";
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
import { initialBidangList, getBidangList } from "@/lib/bidang-data";


const BidangDialog = ({
  bidang,
  onSave,
  children,
}: {
  bidang?: string;
  onSave: (name: string) => void;
  children: React.ReactNode;
}) => {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(bidang || "");

  useEffect(() => {
    if (open) {
      setName(bidang || "");
    }
  }, [open, bidang]);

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
  const [bidangList, setBidangList] = useState<string[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    try {
      const storedData = localStorage.getItem("bidangList");
      if (storedData) {
        setBidangList(JSON.parse(storedData));
      } else {
        setBidangList(initialBidangList);
        localStorage.setItem("bidangList", JSON.stringify(initialBidangList));
      }
    } catch (error) {
      console.error("Failed to access localStorage", error);
      setBidangList(initialBidangList);
    }
  }, []);

  useEffect(() => {
    if (isClient) {
      try {
        localStorage.setItem("bidangList", JSON.stringify(bidangList));
      } catch (error) {
        console.error("Failed to save to localStorage", error);
      }
    }
  }, [bidangList, isClient]);
  
  const isAdmin = user?.role === "admin";

  const handleAddBidang = (name: string) => {
    if (bidangList.includes(name)) {
        toast({
            title: "Gagal Menambah",
            description: `Bidang "${name}" sudah ada.`,
            variant: "destructive",
        });
        return;
    }
    setBidangList([...bidangList, name]);
    toast({
      title: "Sukses",
      description: `Bidang "${name}" berhasil ditambahkan.`,
    });
  };

  const handleUpdateBidang = (oldName: string, newName: string) => {
    if (bidangList.includes(newName) && oldName !== newName) {
        toast({
            title: "Gagal Memperbarui",
            description: `Bidang "${newName}" sudah ada.`,
            variant: "destructive",
        });
        return;
    }
    setBidangList(
      bidangList.map((bidang) => (bidang === oldName ? newName : bidang))
    );
     toast({
      title: "Sukses",
      description: `Bidang "${oldName}" berhasil diperbarui menjadi "${newName}".`,
    });
  };

  const handleDeleteBidang = (nameToDelete: string) => {
    setBidangList(bidangList.filter((bidang) => bidang !== nameToDelete));
    toast({
      title: "Sukses",
      description: `Bidang "${nameToDelete}" berhasil dihapus.`,
    });
  };

  if (!isClient) {
      return null;
  }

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
                Berikut adalah daftar bidang/bagian yang dapat dipilih sebagai penanggung jawab IKU.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama Bidang/Bagian</TableHead>
                  {isAdmin && <TableHead className="text-right w-[150px]">Aksi</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {bidangList.map((bidang) => (
                  <TableRow key={bidang}>
                    <TableCell className="font-medium">{bidang}</TableCell>
                    {isAdmin && (
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                            <BidangDialog bidang={bidang} onSave={(newName) => handleUpdateBidang(bidang, newName)}>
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
                                            <strong>Bidang:</strong> {bidang}
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Batal</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleDeleteBidang(bidang)} className="bg-destructive hover:bg-destructive/90">Hapus</AlertDialogAction>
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
