import QiblaCompass from "@/components/qibla-compass";

export default function QiblaPage() {
  return (
    <div className="container mx-auto p-4">
       <header className="text-center mb-6">
        <h1 className="text-4xl font-headline font-bold text-primary">Qibla Compass</h1>
        <p className="text-muted-foreground font-body">Find the direction to the Kaaba</p>
      </header>
      <QiblaCompass />
    </div>
  );
}
