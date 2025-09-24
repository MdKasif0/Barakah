
"use client";

import { useState, useRef, useEffect } from 'react';
import html2canvas from 'html2canvas';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Mood, MoodVerse } from '@/hooks/use-moodverse';
import { useToast } from '@/hooks/use-toast';
import { Download, Share2, Clipboard, Loader2, Palette, RefreshCw, Pencil } from 'lucide-react';
import { ShareImagePreview } from './share-image-preview';
import { cn } from '@/lib/utils';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';


interface ShareDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    verse: MoodVerse;
    mood: Mood;
    gradient: string;
}

const themes = {
    'dusk-blue': 'from-blue-900 to-indigo-900',
    'teal-dawn': 'from-teal-800 to-green-900',
    'sandy-rose': 'from-rose-800 to-amber-900',
    'default': 'from-gray-900 to-slate-800'
};

export function ShareDialog({ isOpen, onOpenChange, verse, mood, gradient }: ShareDialogProps) {
    const [name, setName] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();
    const previewRef = useRef<HTMLDivElement>(null);
    const [generatedImage, setGeneratedImage] = useState<Blob | null>(null);
    const [activeTheme, setActiveTheme] = useState(themes['dusk-blue']);

    useEffect(() => {
        if (isOpen) {
            const storedName = localStorage.getItem('userName') || 'A Seeker of Knowledge';
            setName(storedName);
            setGeneratedImage(null); // Reset on open
        }
    }, [isOpen]);

    const generateImage = async () => {
        if (!previewRef.current || isLoading) return;
        
        setIsLoading(true);
        setGeneratedImage(null);

        try {
            await new Promise(resolve => setTimeout(resolve, 100)); // allow UI to update
            const canvas = await html2canvas(previewRef.current, {
                useCORS: true,
                allowTaint: true,
                scale: 2,
                backgroundColor: null,
            });
            const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
            if(blob) {
                setGeneratedImage(blob);
            }
        } catch (error) {
            console.error('Error generating image:', error);
            toast({
                variant: 'destructive',
                title: 'Image Generation Failed',
                description: 'There was an issue creating the shareable image.',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleDownload = () => {
        if (!generatedImage) return;
        const url = URL.createObjectURL(generatedImage);
        const a = document.createElement('a');
        a.href = url;
        a.download = `barakah-moodverse-${verse.id}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleShare = async () => {
        if (!generatedImage) return;

        const file = new File([generatedImage], `barakah-moodverse-${verse.id}.png`, { type: 'image/png' });
        const shareData = {
            files: [file],
            title: `Verse for ${mood}`,
            text: `A verse from the Quran for when you're feeling ${mood}.`,
        };

        if (navigator.canShare && navigator.canShare(shareData)) {
            try {
                await navigator.share(shareData);
            } catch (error) {
                console.error('Sharing failed', error);
            }
        } else {
            handleCopyToClipboard();
        }
    };
    
    const handleCopyToClipboard = async () => {
        if (!generatedImage) return;
        try {
             if (navigator.clipboard && navigator.clipboard.write) {
                await navigator.clipboard.write([
                    new ClipboardItem({ 'image/png': generatedImage })
                ]);
                toast({ title: 'Image Copied!', description: 'The image has been copied to your clipboard.' });
            } else {
                throw new Error("Clipboard API not supported for images.");
            }
        } catch (error) {
            console.error('Copy to clipboard failed:', error);
            toast({ variant: 'destructive', title: 'Copy Failed', description: 'Your browser does not support copying images.' });
        }
    };


    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl w-[95vw] h-[90svh] flex flex-col p-0 md:p-6">
                <DialogHeader className="p-6 pb-2 md:p-0">
                    <DialogTitle>Share as Image</DialogTitle>
                    <DialogDescription>
                        Customize and share this beautiful verse as an image.
                    </DialogDescription>
                </DialogHeader>
                
                <div className="flex-1 grid md:grid-cols-2 gap-8 pt-4 overflow-y-auto px-6 md:px-0">
                    {/* Preview (always visible on mobile) */}
                    <div className="relative aspect-square bg-muted/30 rounded-lg flex items-center justify-center md:order-2 -mx-6 md:mx-0 my-auto">
                         <div className={cn("transform scale-[0.35] sm:scale-50 md:scale-[0.4] origin-center transition-opacity", isLoading && "opacity-50")}>
                             <ShareImagePreview verse={verse} name={name} gradient={activeTheme} />
                        </div>
                        
                         {isLoading && (
                             <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-lg">
                                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                             </div>
                        )}
                        
                        {!generatedImage && !isLoading && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
                                <p className="text-muted-foreground">Click 'Generate Preview' to see your image.</p>
                            </div>
                        )}
                    </div>
                    
                    {/* Controls */}
                    <div className="space-y-6 md:order-1">
                        <Tabs defaultValue="text" className="w-full">
                            <TabsList className="grid w-full grid-cols-2 md:hidden">
                                <TabsTrigger value="text"><Pencil className="h-4 w-4 mr-2" /> Text</TabsTrigger>
                                <TabsTrigger value="theme"><Palette className="h-4 w-4 mr-2" /> Theme</TabsTrigger>
                            </TabsList>
                            <TabsContent value="text" className="pt-4 space-y-4">
                                <h3 className="font-semibold text-lg hidden md:block">Customize</h3>
                                <div className="space-y-2">
                                    <Label htmlFor="share-name">Your Name (Optional)</Label>
                                    <Input
                                        id="share-name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Enter your name"
                                    />
                                </div>
                            </TabsContent>
                             <TabsContent value="theme" className="pt-4 space-y-4">
                                 <h3 className="font-semibold text-lg hidden md:block">Theme</h3>
                                <RadioGroup value={activeTheme} onValueChange={(value) => setActiveTheme(value)} className="grid grid-cols-2 gap-2">
                                    {Object.entries(themes).map(([key, value]) => (
                                        <Label key={key} className={cn(
                                            "flex items-center gap-3 rounded-md p-2 border-2 transition-all cursor-pointer",
                                            activeTheme === value ? 'border-primary' : 'border-transparent'
                                        )}>
                                            <RadioGroupItem value={value} id={key} />
                                            <div className="flex items-center gap-2">
                                                <div className={cn("h-6 w-6 rounded-md bg-gradient-to-br", value)} />
                                                <span className="font-semibold capitalize">{key.replace('-', ' ')}</span>
                                            </div>
                                        </Label>
                                    ))}
                                </RadioGroup>
                            </TabsContent>
                        </Tabs>

                         <Button onClick={generateImage} disabled={isLoading} className="w-full">
                            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
                            {generatedImage ? 'Refresh Preview' : 'Generate Preview'}
                        </Button>
                        <div className="space-y-2 rounded-lg bg-accent/50 p-4">
                             <h4 className="font-semibold text-foreground">Export</h4>
                             <div className="flex flex-col sm:flex-row gap-2">
                                <Button onClick={handleDownload} disabled={isLoading || !generatedImage} className="w-full">
                                    <Download className="mr-2 h-4 w-4" /> Download
                                </Button>
                                <Button onClick={handleShare} disabled={isLoading || !generatedImage} className="w-full">
                                    <Share2 className="mr-2 h-4 w-4" /> Share
                                </Button>
                                <Button onClick={handleCopyToClipboard} disabled={isLoading || !generatedImage} className="w-full">
                                    <Clipboard className="mr-2 h-4 w-4" /> Copy
                                </Button>
                             </div>
                        </div>
                    </div>
                </div>

                {/* Hidden element for html2canvas */}
                <div className="absolute -left-[9999px] -top-[9999px]">
                    <ShareImagePreview ref={previewRef} verse={verse} name={name} gradient={activeTheme} />
                </div>
                
                <DialogFooter className="sm:justify-end mt-auto p-6 pt-2 md:p-0 md:pt-4 border-t md:border-0">
                    <Button variant="ghost" onClick={() => onOpenChange(false)}>Close</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
