
"use client";

import { useState, useRef, useEffect, useCallback } from 'react';
import html2canvas from 'html2canvas';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Mood, MoodVerse } from '@/hooks/use-moodverse';
import { useToast } from '@/hooks/use-toast';
import { Download, Share2, Clipboard, Loader2 } from 'lucide-react';
import { ShareImagePreview } from './share-image-preview';
import { cn } from '@/lib/utils';

interface ShareDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    verse: MoodVerse;
    mood: Mood;
    gradient: string;
}

export function ShareDialog({ isOpen, onOpenChange, verse, mood, gradient }: ShareDialogProps) {
    const [name, setName] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();
    const previewRef = useRef<HTMLDivElement>(null);
    const [generatedImage, setGeneratedImage] = useState<Blob | null>(null);

    useEffect(() => {
        if (isOpen) {
            const storedName = localStorage.getItem('userName') || 'A seeker of knowledge';
            setName(storedName);
            setGeneratedImage(null); // Reset on open
        }
    }, [isOpen]);

    const generateImage = useCallback(async (): Promise<Blob | null> => {
        if (!previewRef.current) return null;
        setIsLoading(true);
        try {
            const canvas = await html2canvas(previewRef.current, {
                useCORS: true,
                allowTaint: true,
                scale: 2, // Increase resolution
                backgroundColor: null, // Use transparent background for rounded corners
            });
            return await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
        } catch (error) {
            console.error('Error generating image:', error);
            toast({
                variant: 'destructive',
                title: 'Image Generation Failed',
                description: 'There was an issue creating the shareable image.',
            });
            return null;
        } finally {
            setIsLoading(false);
        }
    }, [toast]);
    
    const handleGenerateAndSet = async () => {
        const blob = await generateImage();
        if (blob) {
            setGeneratedImage(blob);
        }
    };
    
    // Generate image as soon as the dialog is ready
    useEffect(() => {
        if(isOpen && name) {
            // A short delay to allow the preview to render fully before capturing
            const timer = setTimeout(handleGenerateAndSet, 300);
            return () => clearTimeout(timer);
        }
    }, [isOpen, name]);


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
            toast({
                variant: 'destructive',
                title: 'Web Share Not Supported',
                description: 'Your browser does not support sharing files directly.',
            });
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
            <DialogContent className="max-w-4xl w-[95vw]">
                <DialogHeader>
                    <DialogTitle>Share as Image</DialogTitle>
                    <DialogDescription>
                        Customize and share this beautiful verse as an image.
                    </DialogDescription>
                </DialogHeader>
                
                <div className="grid md:grid-cols-2 gap-8 pt-4">
                    {/* Controls */}
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="share-name">Your Name</Label>
                            <Input
                                id="share-name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter your name"
                            />
                        </div>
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

                    {/* Preview */}
                    <div className="relative aspect-square">
                        <div className="absolute inset-0 flex items-center justify-center">
                            {isLoading && <Loader2 className="h-12 w-12 animate-spin text-primary" />}
                        </div>
                        <div className={cn(isLoading && "opacity-50", "transition-opacity")}>
                             {/* This is the live preview the user sees */}
                             <ShareImagePreview verse={verse} name={name} gradient={gradient} />
                        </div>
                    </div>
                </div>

                {/* Hidden element for html2canvas */}
                <div className="absolute -left-[9999px] -top-[9999px]">
                    <ShareImagePreview ref={previewRef} verse={verse} name={name} gradient={gradient} />
                </div>
                
                <DialogFooter className="sm:justify-end mt-4">
                    <Button variant="ghost" onClick={() => onOpenChange(false)}>Close</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
