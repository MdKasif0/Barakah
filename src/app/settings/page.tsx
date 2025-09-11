import SettingsPanel from "@/components/settings-panel";

export default function SettingsPage() {
  return (
    <div className="container mx-auto p-4 pb-24">
      <header className="text-center mb-6">
        <h1 className="text-4xl font-headline font-bold text-primary">Settings</h1>
        <p className="text-muted-foreground font-body">Customize your experience</p>
      </header>
      <SettingsPanel />
    </div>
  );
}
