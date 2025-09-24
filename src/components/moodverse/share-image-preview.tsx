
"use client";

import React, { forwardRef, useMemo } from 'react';
import { MoodVerse } from '@/hooks/use-moodverse';
import { cn } from '@/lib/utils';
import Image from 'next/image';

interface ShareImagePreviewProps {
    verse: MoodVerse;
    name: string;
    gradient: string;
}

// Function to truncate text to a certain number of lines
const truncateText = (text: string, maxLines: number) => {
    if (!text) return ''; // Add a guard clause to prevent error
    const lines = text.split(/\r\n|\r|\n/);
    if (lines.length > maxLines) {
        return lines.slice(0, maxLines).join('\n') + '...';
    }
    return text;
};

export const ShareImagePreview = forwardRef<HTMLDivElement, ShareImagePreviewProps>(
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
                className={cn(
                    'relative w-[1200px] h-[1200px] flex flex-col justify-between p-20 text-white bg-gradient-to-br',
                    gradient
                )}
            >
                {/* Grain/Noise Texture */}
                <div 
                    className="absolute inset-0 w-full h-full opacity-[0.04]"
                    style={{ backgroundImage: 'url(/noise.png)', backgroundSize: '200px 200px' }}
                />

                {/* Header */}
                 <div className="text-center z-10">
                    {name && (
                        <p className="text-4xl font-semibold opacity-80 uppercase tracking-widest" style={{ fontFamily: 'Poppins, sans-serif' }}>
                            {name}
                        </p>
                    )}
                </div>

                {/* Main Content */}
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

                {/* Footer */}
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
