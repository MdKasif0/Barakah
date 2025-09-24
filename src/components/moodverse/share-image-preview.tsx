
"use client";

import React, { forwardRef } from 'react';
import { MoodVerse } from '@/hooks/use-moodverse';
import { cn } from '@/lib/utils';
import Image from 'next/image';

interface ShareImagePreviewProps {
    verse: MoodVerse;
    name: string;
    gradient: string;
}

export const ShareImagePreview = forwardRef<HTMLDivElement, ShareImagePreviewProps>(
    ({ verse, name, gradient }, ref) => {
        return (
            <div
                ref={ref}
                className={cn(
                    'w-[1200px] h-[1200px] flex flex-col justify-between p-20 text-white bg-gradient-to-br',
                    gradient
                )}
            >
                {/* Header */}
                <div className="text-center">
                    <p className="text-4xl font-semibold opacity-80" style={{ fontFamily: 'Poppins, sans-serif' }}>
                        A reminder for
                    </p>
                    <p className="text-6xl font-bold" style={{ fontFamily: 'Poppins, sans-serif' }}>
                        {name}
                    </p>
                </div>

                {/* Main Content */}
                <div className="text-center space-y-12 my-auto">
                    <p className="font-arabic text-8xl leading-tight text-white/90" dir="rtl">
                        {verse.arabic}
                    </p>
                    <p className="text-4xl leading-snug opacity-90 max-w-5xl mx-auto" style={{ fontFamily: 'Poppins, sans-serif' }}>
                        "{verse.translation}"
                    </p>
                    <p className="text-3xl font-semibold opacity-70" style={{ fontFamily: 'Poppins, sans-serif' }}>
                        - {verse.ref} -
                    </p>
                </div>

                {/* Footer */}
                <div className="flex justify-between items-center">
                    <p className="text-2xl opacity-60" style={{ fontFamily: 'Poppins, sans-serif' }}>
                        Translation: Sahih International
                    </p>
                    <div className="flex items-center gap-4">
                        <p className="text-3xl font-bold" style={{ fontFamily: 'Poppins, sans-serif' }}>Barakah</p>
                        <Image src="/barakah-logo.png" alt="Barakah App Logo" width={80} height={80} className="rounded-full" />
                    </div>
                </div>
            </div>
        );
    }
);
ShareImagePreview.displayName = 'ShareImagePreview';
