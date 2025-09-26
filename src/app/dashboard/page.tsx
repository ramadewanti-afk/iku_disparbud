import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DashboardPage() {
  return (
    <div className="flex flex-col h-full">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-8">
        <h1 className="text-2xl font-bold font-headline">Dashboard</h1>
      </header>
      <main className="flex-1 p-4 md:p-8">
        <Card>
          <CardHeader>
            <CardTitle>Ringkasan Kinerja</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Halaman ini akan berisi ringkasan, grafik, dan insight dari keseluruhan data kinerja.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
