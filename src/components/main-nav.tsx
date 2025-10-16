
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Settings, Headphones } from 'lucide-react';
import { cn } from '@/lib/utils';

const QuranIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg
        height="800px"
        width="800px"
        version="1.1"
        id="Layer_1"
        xmlns="http://www.w3.org/2000/svg"
        xmlnsXlink="http://www.w3.org/1999/xlink"
	    viewBox="0 0 512 512"
        xmlSpace="preserve"
        fill="currentColor"
        {...props}
    >
        <g>
            <g>
                <path d="M456.348,0H105.739C68.915,0,38.957,29.959,38.957,66.783v378.435c0,36.824,29.959,66.783,66.783,66.783h350.609
                    c9.22,0,16.696-7.475,16.696-16.696c0-7.116,0-465.659,0-478.609C473.043,7.475,465.568,0,456.348,0z M72.348,66.783
                    c0-18.412,14.979-33.391,33.391-33.391v345.043c-12.16,0-23.56,3.282-33.391,8.984V66.783z M439.652,478.609H105.739
                    c-18.412,0-33.391-14.979-33.391-33.391c0-18.412,14.979-33.391,33.391-33.391h333.913V478.609z M439.652,378.435H139.13V33.391
                    h300.522V378.435z"/>
            </g>
        </g>
        <g>
            <g>
                <path d="M379.339,227.085c-63.544,34.892-135.956-21.321-121.504-90.086c2.93-13.943-11.891-24.918-24.374-18.068
                    c-37.587,20.64-60.938,59.763-60.938,102.103c0,64.442,52.428,116.87,116.87,116.87c56.115,0,103.175-39.706,114.322-92.75
                    C406.642,231.217,391.826,220.233,379.339,227.085z M289.391,304.512c-46.03,0-83.478-37.448-83.478-83.478
                    c0-18.718,6.441-36.571,17.763-50.955c8.858,65.164,70.185,109.806,133.441,99.636
                    C341.771,290.95,316.777,304.512,289.391,304.512z"/>
            </g>
        </g>
        <g>
            <g>
                <path d="M404.419,103.634c-1.965-6.044-7.188-10.449-13.477-11.362l-13.457-1.956l-6.017-12.193
                    c-2.813-5.699-8.616-9.306-14.972-9.306s-12.159,3.607-14.972,9.306l-6.017,12.193l-13.456,1.956
                    c-6.289,0.913-11.514,5.318-13.477,11.363c-1.965,6.044-0.326,12.679,4.225,17.114l9.736,9.491l-2.297,13.401
                    c-1.074,6.264,1.502,12.593,6.643,16.329c5.132,3.728,11.95,4.233,17.583,1.27l12.034-6.327l12.035,6.328
                    c5.626,2.956,12.442,2.464,17.583-1.271c5.141-3.735,7.717-10.066,6.643-16.329l-2.297-13.401l9.736-9.491
                    C404.745,116.314,406.382,109.679,404.419,103.634z"/>
            </g>
        </g>
    </svg>
);

const NamazIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg
        version="1.1"
        id="Capa_1"
        xmlns="http://www.w3.org/2000/svg"
        xmlnsXlink="http://www.w3.org/1999/xlink"
	    viewBox="0 0 197.513 197.513"
        xmlSpace="preserve"
        fill="currentColor"
        {...props}
    >
        <g>
	        <path stroke="currentColor" strokeWidth="10" d="M193.704,42.506c0-22.157-20.238-39.625-22.55-41.543L169.969,0l-1.185,0.97
		c-2.312,1.915-22.55,19.383-22.55,41.54v1.872h2.376c-0.999,1.435-1.539,3.131-1.539,4.885c0,4.109,2.885,7.573,6.939,8.403v14.405
		c-12.501-25.152-52.738-43.44-54.499-44.224l-0.755-0.34l-0.762,0.34c-1.761,0.784-41.991,19.065-54.488,44.224V57.68
		c3.937-0.87,6.75-4.33,6.75-8.414c0-1.75-0.544-3.446-1.542-4.885h2.57V42.51c0-22.157-20.238-39.625-22.55-41.543l-1.185-0.963
		l-1.192,0.97C25.44,1.732,3.81,19.895,3.81,42.513v1.872h2.194c-0.998,1.435-1.55,3.135-1.55,4.885
		c0,4.212,3.035,7.773,7.125,8.482v139.761h69.369l-0.007-68.088l-0.043-0.619l0.097-0.644c1.389-7.77,14.283-14.541,17.483-16.119
		c3.203,1.568,16.091,8.299,17.479,16.019l0.057,68.871l0.011,0.573h69.909V57.716c3.98-0.791,6.932-4.341,6.932-8.45
		c0-1.75-0.537-3.446-1.539-4.885h2.376V42.506z M7.6,40.645C8.613,23.291,23.594,8.503,27.548,4.892
		c3.951,3.611,18.925,18.399,19.941,35.753H7.6z M13.072,54.144c-2.688,0-4.878-2.19-4.878-4.878c0-2.695,2.19-4.885,4.878-4.885
		c0.458,0,0.931,0.079,1.492,0.265l25.102,0.079l0.49-0.079c0.558-0.183,1.034-0.265,1.485-0.265c2.695,0,4.885,2.19,4.885,4.885
		c0,2.688-2.19,4.878-4.885,4.878h-1.865v139.632H15.319V53.987L13.072,54.144z M119.747,128.255l-0.097-2.294h-0.387
		c-3.228-10.146-19.326-17.372-20.017-17.68l-0.769-0.351l-0.752,0.344c-0.168,0.075-16.774,7.494-20.024,17.687h-0.49l0.014,2.086
		c-0.061,0.469-0.1,0.945-0.1,1.421l0.086,64.305H43.75L43.739,86.562l-0.204-0.977l0.032-0.49h110.2v108.679h-34.01l0.075-64.305
		C119.836,128.996,119.8,128.517,119.747,128.255z M44.115,81.365c5.483-25.75,48.551-46.883,54.642-49.75
		c6.095,2.867,49.159,23.985,54.635,49.75C153.391,81.365,44.115,81.365,44.115,81.365z M155.693,44.381
		c0.451,0,0.927,0.079,1.474,0.265l25.113,0.079l0.494-0.079c0.548-0.183,1.024-0.265,1.474-0.265c2.702,0,4.885,2.19,4.885,4.885
		c0,2.727-2.183,4.864-4.996,4.864l-1.947-0.075V193.78h-24.444V55.934l-0.208-1.861l-1.85,0.072c-2.702,0-4.885-2.19-4.885-4.878
		C150.807,46.568,152.991,44.381,155.693,44.381z M150.024,40.645c1.009-17.354,15.997-32.142,19.945-35.753
		c3.951,3.611,18.925,18.399,19.945,35.753H150.024z"/>
        </g>
    </svg>
);


const navItems = [
  { href: '/home', label: 'Home', icon: Home },
  { href: '/prayer', label: 'Prayer', icon: NamazIcon },
  { href: '/quran', label: 'Quran', icon: QuranIcon },
  { href: '/recitation', label: 'Recitation', icon: Headphones },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function MainNav() {
  const pathname = usePathname();
  
  const isQuranReadingPage = /^\/quran\/\d+$/.test(pathname);
  const isPlayerPage = /^\/recitation\/player\/.+$/.test(pathname);

  // Don't show nav on onboarding pages, AI chat, Quran reading, or full player pages
  if (pathname.startsWith('/onboarding') || pathname === '/' || pathname === '/ai' || isQuranReadingPage || isPlayerPage) {
    return null;
  }

  return (
    <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-4rem)] max-w-xs z-50 md:hidden">
      <div className="flex justify-around items-center h-16 bg-background/70 text-foreground rounded-full shadow-lg backdrop-blur-md border border-border/20">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href) && (item.href !== '/recitation' || pathname === item.href || pathname.startsWith('/recitation/'));
          
          if(item.href === '/recitation' && pathname.startsWith('/recitation')) {
             // Special handling for recitation sub-pages
            const currentMainPath = `/${pathname.split('/')[1]}`;
            const isActive = currentMainPath === item.href;

             return (
                <Link href={item.href} key={item.label} className="flex-1 flex justify-center items-center h-full">
                <div
                    className={cn(
                    'relative flex flex-col items-center justify-center gap-1 w-12 h-12 transition-all duration-300 transform',
                    !isActive && 'text-muted-foreground hover:text-foreground'
                    )}
                >
                    <div className={cn(
                        'absolute flex items-center justify-center h-12 w-12 rounded-full transition-all duration-300',
                        isActive ? 'bg-background' : 'bg-transparent'
                    )}>
                    <item.icon className={cn("h-6 w-6", isActive ? 'text-foreground' : '')} />
                    </div>
                </div>
                </Link>
            );
          }


          return (
            <Link href={item.href} key={item.label} className="flex-1 flex justify-center items-center h-full">
               <div
                className={cn(
                  'relative flex flex-col items-center justify-center gap-1 w-12 h-12 transition-all duration-300 transform',
                  !isActive && 'text-muted-foreground hover:text-foreground'
                )}
              >
                <div className={cn(
                    'absolute flex items-center justify-center h-12 w-12 rounded-full transition-all duration-300',
                     isActive ? 'bg-background' : 'bg-transparent'
                )}>
                   <item.icon className={cn("h-6 w-6", isActive ? 'text-foreground' : '')} />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
