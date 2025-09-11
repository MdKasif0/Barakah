import RamadanCalendar from "@/components/ramadan-calendar";

export default function RamadanPage() {
    return (
    <div className="container mx-auto p-4 pb-24">
      <header className="text-center mb-6">
        <h1 className="text-4xl font-headline font-bold text-primary">Ramadan Calendar</h1>
        <p className="text-muted-foreground font-body">Track the blessed month</p>
      </header>
      <RamadanCalendar />
    </div>
  );
}
