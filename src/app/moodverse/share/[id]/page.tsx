
"use client";

import { useState, useEffect, useRef, useMemo, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import html2canvas from 'html2canvas';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import type { MoodVerse } from '@/hooks/use-moodverse';
import { cn } from '@/lib/utils';
import { ChevronLeft, Download, Share2, Clipboard, Loader2, RefreshCw, Image as ImageIcon } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import Image from 'next/image';

const themes = {
    'dusk-blue': 'from-blue-900 to-indigo-900',
    'teal-dawn': 'from-teal-800 to-green-900',
    'sandy-rose': 'from-rose-800 to-amber-900',
    'default': 'from-gray-900 to-slate-800'
};

const truncateText = (text: string, maxLines: number) => {
    if (!text) return '';
    const lines = text.split(/\r\n|\r|\n/);
    if (lines.length > maxLines) {
        return lines.slice(0, maxLines).join('\n') + '...';
    }
    return text;
};

// This is the preview component, now self-contained within the page file.
const ShareImagePreview = React.forwardRef<HTMLDivElement, { verse: MoodVerse; name: string; gradient: string }>(
    ({ verse, name, gradient }, ref) => {
        const arabicFontSize = useMemo(() => {
            const length = verse.arabic.length;
            if (length > 200) return 'text-6xl';
            if (length > 100) return 'text-7xl';
            return 'text-8xl';
        }, [verse.arabic]);

        const truncatedTranslation = useMemo(() => {
            return truncateText(verse.translation, 4);
        }, [verse.translation]);

        return (
            <div
                ref={ref}
                className={cn('relative w-[1200px] h-[1200px] flex flex-col justify-between p-20 text-white bg-gradient-to-br', gradient)}
            >
                <div 
                    className="absolute inset-0 w-full h-full opacity-[0.04]"
                    style={{ backgroundImage: 'url(/noise.png)', backgroundSize: '200px 200px' }}
                />
                 <div className="text-center z-10">
                    {name && (
                        <p className="text-4xl font-semibold opacity-80 uppercase tracking-widest" style={{ fontFamily: 'Poppins, sans-serif' }}>
                            {name}
                        </p>
                    )}
                </div>
                <div className="text-center space-y-12 my-auto z-10">
                    <p 
                        className={cn("font-arabic leading-tight text-white", arabicFontSize)} 
                        dir="rtl"
                        style={{ textShadow: '2px 2px 20px rgba(0,0,0,0.3)'}}
                    >
                        {verse.arabic}
                    </p>
                    <p className="text-4xl leading-snug opacity-90 max-w-5xl mx-auto" style={{ fontFamily: 'Poppins, sans-serif', fontStyle: 'italic' }}>
                        "{truncatedTranslation}"
                    </p>
                    <p className="text-3xl font-semibold opacity-70" style={{ fontFamily: 'Poppins, sans-serif' }}>
                        - {verse.ref} -
                    </p>
                </div>
                <div className="flex justify-between items-center z-10">
                    <p className="text-2xl opacity-60" style={{ fontFamily: 'Poppins, sans-serif' }}>
                        Translation: Sahih International
                    </p>
                    <div className="flex items-center gap-4">
                        <p className="text-3xl font-bold" style={{ fontFamily: 'Poppins, sans-serif' }}>Barakah</p>
                        <div className="relative w-[80px] h-[80px]">
                          <Image src="/barakah-logo.png" alt="Barakah App Logo" layout="fill" className="rounded-full" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }
);
ShareImagePreview.displayName = 'ShareImagePreview';


function SharePageContent() {
    const params = useParams();
    const router = useRouter();
    const { toast } = useToast();
    const verseId = params.id as string;

    const [verse, setVerse] = useState<MoodVerse | null>(null);
    const [name, setName] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [activeTheme, setActiveTheme] = useState(themes['dusk-blue']);
    const previewRef = useRef<HTMLDivElement>(null);
    const [generatedImageBlob, setGeneratedImageBlob] = useState<Blob | null>(null);

    useEffect(() => {
        async function fetchVerse() {
            if (!verseId) return;
            setIsLoading(true);
            try {
                const response = await fetch('/data/moodverses/moodverses.json');
                const verses: MoodVerse[] = await response.json();
                const foundVerse = verses.find(v => v.id === verseId);
                setVerse(foundVerse || null);
            } catch (error) {
                console.error("Failed to fetch verse data:", error);
                toast({ variant: 'destructive', title: 'Error', description: 'Could not load verse data.' });
            } finally {
                setIsLoading(false);
            }
        }
        fetchVerse();

        const storedName = localStorage.getItem('userName') || 'A Seeker';
        setName(storedName);
    }, [verseId, toast]);

    const generateImage = async () => {
        if (!previewRef.current || isGenerating) return;
        
        setIsGenerating(true);
        setGeneratedImageBlob(null);

        try {
            await new Promise(resolve => setTimeout(resolve, 100)); // allow UI to update
            const canvas = await html2canvas(previewRef.current, {
                useCORS: true,
                allowTaint: true,
                scale: 1, // Render at 1x for performance, it's already 1200px
                backgroundColor: null,
            });
            const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
            if(blob) {
                setGeneratedImageBlob(blob);
                 toast({ title: 'Preview Generated!', description: 'You can now download or share the image.' });
            }
        } catch (error) {
            console.error('Error generating image:', error);
            toast({ variant: 'destructive', title: 'Image Generation Failed' });
        } finally {
            setIsGenerating(false);
        }
    };

    const handleDownload = () => {
        if (!generatedImageBlob) return;
        const url = URL.createObjectURL(generatedImageBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `barakah-moodverse-${verse?.id || 'image'}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleShare = async () => {
        if (!generatedImageBlob) return;
        const file = new File([generatedImageBlob], `barakah-moodverse-${verse?.id}.png`, { type: 'image/png' });
        const shareData = {
            files: [file],
            title: `Verse for your mood`,
            text: `A beautiful verse from the Quran, shared from the Barakah App.`,
        };
        if (navigator.canShare && navigator.canShare(shareData)) {
            await navigator.share(shareData).catch(err => console.error('Share failed', err));
        } else {
            handleCopyToClipboard();
        }
    };
    
    const handleCopyToClipboard = async () => {
        if (!generatedImageBlob) return;
        try {
            await navigator.clipboard.write([ new ClipboardItem({ 'image/png': generatedImageBlob }) ]);
            toast({ title: 'Image Copied!', description: 'You can now paste the image.' });
        } catch (error) {
            console.error('Copy to clipboard failed:', error);
            toast({ variant: 'destructive', title: 'Copy Failed', description: 'Your browser may not support copying images.' });
        }
    };

    if (isLoading) {
        return (
            <div className="container mx-auto p-4 animate-pulse">
                <header className="flex items-center justify-between py-4">
                    <Skeleton className="h-10 w-10" />
                    <Skeleton className="h-6 w-32" />
                    <div className="w-10"></div>
                </header>
                <main className="space-y-8">
                    <Skeleton className="aspect-square w-full max-w-md mx-auto rounded-lg" />
                    <div className="space-y-4">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-20 w-full" />
                        <Skeleton className="h-12 w-full" />
                    </div>
                </main>
            </div>
        );
    }

    if (!verse) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center text-center p-4">
                <p>Verse not found.</p>
                <Link href="/moodverse">
                    <Button variant="link">Go back</Button>
                </Link>
            </div>
        );
    }
    
    const generatedImageUrl = generatedImageBlob ? URL.createObjectURL(generatedImageBlob) : null;

    return (
        <div className="bg-background min-h-screen pb-24">
            <header className="container mx-auto p-4 flex items-center justify-between sticky top-0 bg-background/80 backdrop-blur-md z-20 border-b">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ChevronLeft />
                </Button>
                <h1 className="text-lg font-bold text-foreground">Share as Image</h1>
                <div className="w-10"></div>
            </header>

            <main className="container mx-auto max-w-xl p-4 space-y-8">
                {/* Image Preview */}
                <div className="relative aspect-square bg-muted/30 rounded-lg flex items-center justify-center overflow-hidden">
                    {generatedImageUrl ? (
                        <Image src={generatedImageUrl} alt="Generated verse image" fill className="object-contain" />
                    ) : (
                        <div className="text-center text-muted-foreground p-4">
                            <ImageIcon className="h-12 w-12 mx-auto mb-2" />
                            <p>Customize your image and click "Generate Preview"</p>
                        </div>
                    )}
                    {isGenerating && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm">
                            <Loader2 className="h-12 w-12 animate-spin text-white" />
                        </div>
                    )}
                </div>

                {/* Customization Section */}
                <div className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="share-name">Your Name (Optional)</Label>
                        <Input id="share-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., A Seeker" />
                    </div>
                    
                    <div className="space-y-3">
                         <Label>Theme</Label>
                        <RadioGroup value={activeTheme} onValueChange={(value) => setActiveTheme(value)} className="grid grid-cols-2 gap-2">
                            {Object.entries(themes).map(([key, value]) => (
                                <Label key={key} className={cn("flex items-center gap-3 rounded-md p-2 border-2 transition-all cursor-pointer", activeTheme === value ? 'border-primary' : 'border-muted')}>
                                    <RadioGroupItem value={value} id={key} />
                                    <div className="flex items-center gap-2">
                                        <div className={cn("h-6 w-6 rounded-md bg-gradient-to-br", value)} />
                                        <span className="font-semibold capitalize">{key.replace('-', ' ')}</span>
                                    </div>
                                </Label>
                            ))}
                        </RadioGroup>
                    </div>
                </div>

                {/* Actions */}
                <div className="space-y-4">
                    <Button onClick={generateImage} disabled={isGenerating} className="w-full text-lg py-6">
                        {isGenerating ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <RefreshCw className="mr-2 h-5 w-5" />}
                        {generatedImageBlob ? 'Refresh Preview' : 'Generate Preview'}
                    </Button>

                    {generatedImageBlob && (
                         <div className="space-y-2 rounded-lg bg-accent/50 p-4">
                             <h4 className="font-semibold text-foreground text-center">Export</h4>
                             <div className="flex flex-col sm:flex-row gap-2">
                                <Button onClick={handleDownload} variant="secondary" className="w-full"><Download className="mr-2 h-4 w-4" /> Download</Button>
                                <Button onClick={handleShare} variant="secondary" className="w-full"><Share2 className="mr-2 h-4 w-4" /> Share</Button>
                                <Button onClick={handleCopyToClipboard} variant="secondary" className="w-full"><Clipboard className="mr-2 h-4 w-4" /> Copy</Button>
                             </div>
                        </div>
                    )}
                </div>
            </main>

            {/* Hidden element for html2canvas to render */}
            <div className="absolute -left-[9999px] -top-[9999px]">
                <ShareImagePreview ref={previewRef} verse={verse} name={name} gradient={activeTheme} />
            </div>
        </div>
    );
}


export default function SharePage() {
    return (
        <Suspense fallback={<div className="text-center py-20">Loading...</div>}>
            <SharePageContent />
        </Suspense>
    );
}

