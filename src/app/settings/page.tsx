
import SettingsPanel from "@/components/settings-panel";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function SettingsPage() {
  return (
    <div className="bg-background min-h-screen pb-24 animate-fade-in">
      <header className="container mx-auto p-4 flex items-center gap-4">
        <Link href="/" passHref>
          <Button variant="ghost" size="icon">
            <ChevronLeft />
          </Button>
        </Link>
        <h1 className="text-xl font-bold text-foreground">Settings</h1>
      </header>
      <main className="container mx-auto">
        <SettingsPanel />
      </main>
    </div>
  );
}
