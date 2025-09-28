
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
import { getUrusanList, initialUrusanList } from "@/lib/urusan-data";


const UrusanDialog = ({
  urusan,
  onSave,
  children,
}: {
  urusan?: string;
  onSave: (name: string) => void;
  children: React.ReactNode;
}) => {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(urusan || "");

  useEffect(() => {
    if (open) {
      setName(urusan || "");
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
  const [urusanList, setUrusanList] = useState<string[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    try {
      const storedData = localStorage.getItem("urusanList");
      if (storedData) {
        setUrusanList(JSON.parse(storedData));
      } else {
        setUrusanList(initialUrusanList);
        localStorage.setItem("urusanList", JSON.stringify(initialUrusanList));
      }
    } catch (error) {
      console.error("Failed to access localStorage", error);
      setUrusanList(initialUrusanList);
    }
  }, []);

  useEffect(() => {
    if (isClient) {
      try {
        localStorage.setItem("urusanList", JSON.stringify(urusanList));
      } catch (error) {
        console.error("Failed to save to localStorage", error);
      }
    }
  }, [urusanList, isClient]);

  const isAdmin = user?.role === "admin";

  const handleAddUrusan = (name: string) => {
    if (urusanList.includes(name)) {
        toast({
            title: "Gagal Menambah",
            description: `Urusan "${name}" sudah ada.`,
            variant: "destructive",
        });
        return;
    }
    setUrusanList([...urusanList, name]);
    toast({
      title: "Sukses",
      description: `Urusan "${name}" berhasil ditambahkan.`,
    });
  };

  const handleUpdateUrusan = (oldName: string, newName: string) => {
     if (urusanList.includes(newName) && oldName !== newName) {
        toast({
            title: "Gagal Memperbarui",
            description: `Urusan "${newName}" sudah ada.`,
            variant: "destructive",
        });
        return;
    }
    setUrusanList(
      urusanList.map((urusan) => (urusan === oldName ? newName : urusan))
    );
     toast({
      title: "Sukses",
      description: `Urusan "${oldName}" berhasil diperbarui menjadi "${newName}".`,
    });
  };

  const handleDeleteUrusan = (nameToDelete: string) => {
    setUrusanList(urusanList.filter((urusan) => urusan !== nameToDelete));
    toast({
      title: "Sukses",
      description: `Urusan "${nameToDelete}" berhasil dihapus.`,
    });
  };
  
  if (!isClient) {
      return null;
  }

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
                Berikut adalah daftar urusan yang dikelola (menggunakan data sementara dari local storage).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama Urusan</TableHead>
                  {isAdmin && <TableHead className="text-right w-[150px]">Aksi</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {urusanList.map((urusan) => (
                  <TableRow key={urusan}>
                    <TableCell className="font-medium">{urusan}</TableCell>
                    {isAdmin && (
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                            <UrusanDialog urusan={urusan} onSave={(newName) => handleUpdateUrusan(urusan, newName)}>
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
                                            <strong>Urusan:</strong> {urusan}
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Batal</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleDeleteUrusan(urusan)} className="bg-destructive hover:bg-destructive/90">Hapus</AlertDialogAction>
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

    