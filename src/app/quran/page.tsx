import QuranReader from "@/components/quran-reader";

export default function QuranPage() {
    return (
    <div className="container mx-auto p-4 pb-24 animate-fade-in">
      <header className="text-center mb-6">
        <h1 className="text-4xl font-headline font-bold text-primary">Quran Reader</h1>
        <p className="text-muted-foreground font-body">Read and search the Holy Quran</p>
      </header>
      <QuranReader />
    </div>
  );
}
