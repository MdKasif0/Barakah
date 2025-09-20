
import Link from 'next/link';
import { ChevronLeft, Mail, Github } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const InstagramIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width="24" 
        height="24" 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        {...props}
    >
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect>
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
    </svg>
);


const contactOptions = [
  {
    icon: <Mail className="h-6 w-6 text-primary" />,
    title: "Email",
    username: "md.kasif@foo-company.com",
    url: "mailto:md.kasif@foo-company.com",
    cta: "Send an Email",
  },
  {
    icon: <InstagramIcon className="h-6 w-6 text-primary" />,
    title: "Instagram",
    username: "@developer_md_kasif",
    url: "https://www.instagram.com/developer_md_kasif",
    cta: "Follow on Instagram",
  },
  {
    icon: <Github className="h-6 w-6 text-primary" />,
    title: "GitHub",
    username: "developer-md-kasif",
    url: "https://github.com/developer-md-kasif",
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
