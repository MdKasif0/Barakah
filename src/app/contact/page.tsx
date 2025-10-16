
import Link from 'next/link';
import { ChevronLeft, Mail, Github } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const XIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width="24" 
        height="24" 
        viewBox="0 0 16 16"
        fill="currentColor"
        {...props}
    >
        <path d="M12.6.75h2.454l-5.36 6.142L16 15.25h-4.937l-3.867-5.07-4.425 5.07H.316l5.733-6.57L0 .75h5.063l3.495 4.633L12.601.75zM11.46 13.812h1.57L5.48 2.161h-1.667L11.46 13.812z"/>
    </svg>
);


const contactOptions = [
  {
    icon: <Mail className="h-6 w-6 text-primary" />,
    title: "Email",
    username: "mdkasifuddin123@gmail.com",
    url: "mailto:mdkasifuddin123@gmail.com",
    cta: "Send an Email",
  },
  {
    icon: <XIcon className="h-6 w-6 text-primary" />,
    title: "X (Twitter)",
    username: "@md_kasif_uddin",
    url: "https://x.com/md_kasif_uddin",
    cta: "Follow on X",
  },
  {
    icon: <Github className="h-6 w-6 text-primary" />,
    title: "GitHub",
    username: "MdKasif0",
    url: "https://github.com/MdKasif0",
    cta: "View on GitHub",
  },
];

export default function ContactPage() {
  return (
    <div className="bg-background min-h-screen pb-24 animate-fade-in">
       <header className="container mx-auto p-4 flex items-center gap-4">
        <Link href="/" passHref>
            <Button variant="ghost" size="icon">
                <ChevronLeft />
            </Button>
        </Link>
        <h1 className="text-xl font-bold text-foreground">Contact Us</h1>
      </header>
      <main className="container mx-auto p-4">
        <Card className="max-w-2xl mx-auto shadow-lg aspect-[4/3] flex flex-col">
            <CardHeader className="text-center items-center gap-4 p-4 md:p-6">
                <Avatar className='w-24 h-24 border-4 border-primary/20'>
                    <AvatarImage src="/barakah-logo.png" alt="Barakah App" />
                    <AvatarFallback>B</AvatarFallback>
                </Avatar>
                <CardTitle className="text-2xl font-bold">Get in Touch</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-4 md:p-6 flex-1 flex flex-col justify-center">
                {contactOptions.map((option) => (
                    <div key={option.title} className="p-4 border rounded-lg bg-accent/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            {option.icon}
                            <div>
                                <p className="font-semibold">{option.title}</p>
                                <p className="text-sm text-muted-foreground">{option.username}</p>
                            </div>
                        </div>
                        <Button asChild variant="outline" className="w-full sm:w-auto">
                            <a href={option.url} target="_blank" rel="noopener noreferrer">
                                {option.cta}
                            </a>
                        </Button>
                    </div>
                ))}
            </CardContent>
        </Card>
      </main>
    </div>
  );
}
