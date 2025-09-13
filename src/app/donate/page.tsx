
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function DonatePage() {
  return (
    <div className="bg-background min-h-screen">
       <header className="container mx-auto p-4 flex items-center gap-4">
        <Link href="/" passHref>
            <Button variant="ghost" size="icon">
                <ChevronLeft />
            </Button>
        </Link>
        <h1 className="text-xl font-bold text-foreground">Support Barakah</h1>
      </header>
      <main className="container mx-auto p-4 flex justify-center">
        <Card className="w-full max-w-md shadow-lg">
            <CardHeader className="text-center">
                <CardTitle className="font-headline text-2xl text-primary">Support Our Mission</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-6">
                <p className="text-muted-foreground">
                    Keeping our servers running 24/7 to provide you with uninterrupted access to prayer times, the Holy Quran, and our other features requires significant resources. Your generous contribution helps us sustain and grow this platform.
                </p>

                <blockquote className="border-l-4 border-primary pl-4 italic text-left bg-accent/50 p-4 rounded-r-lg">
                    <p className="font-arabic text-lg text-accent-foreground">
                    "ٱلَّذِينَ يُنفِقُونَ أَمْوَٰلَهُمْ فِى سَبِيلِ ٱللَّهِ كَمَثَلِ حَبَّةٍ أَنۢبَتَتْ سَبْعَ سَنَابِلَ فِى كُلِّ سُنۢبُلَةٍ مِّا۟ئَةُ حَبَّةٍ ۗ وَٱللَّهُ يُضَٰعِفُ لِمَن يَشَآءُ ۗ وَٱللَّهُ وَٰسِعٌ عَلِيمٌ"
                    </p>
                    <p className="text-sm text-accent-foreground/80 mt-2">
                    "The example of those who spend their wealth in the way of Allah is like a seed [of grain] which grows seven spikes; in each spike is a hundred grains. And Allah multiplies [His reward] for whom He wills. And Allah is all-Encompassing and Knowing."
                    </p>
                    <cite className="block text-xs text-accent-foreground/60 mt-2 not-italic">— Quran 2:261</cite>
                </blockquote>
                
                <div className="space-y-4">
                    <h3 className="font-semibold text-lg text-foreground">Scan to Donate</h3>
                    <div className="flex justify-center">
                         <Image
                            src="/donate-qrcode.png"
                            alt="Donation QR Code"
                            width={250}
                            height={250}
                            className="rounded-lg border-4 border-border shadow-md"
                        />
                    </div>
                </div>

                <p className="text-sm text-muted-foreground pt-4">
                    May Allah reward you for your generosity.
                </p>
            </CardContent>
        </Card>
      </main>
    </div>
  );
}
