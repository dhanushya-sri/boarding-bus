'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BusFront, History } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export function Header() {
  const pathname = usePathname();

  const navLinks = [
    { href: '/', label: 'Generator', icon: BusFront },
    { href: '/history', label: 'History', icon: History },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-screen-2xl items-center">
        <div className="mr-4 flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
             <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6 text-primary"
            >
              <path d="M6 17H20" />
              <path d="M12 5L17.82 10.82" />
              <path d="M12 5L6.18 10.82" />
              <path d="M12 5V17" />
              <path d="M12 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
              <path d="M5 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
              <path d="M19 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
            </svg>
            <span className="font-bold sm:inline-block">Boarding Genius</span>
          </Link>
          <nav className="flex items-center space-x-6 text-sm font-medium">
            {navLinks.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  'transition-colors hover:text-foreground/80 flex items-center gap-2',
                  pathname === href ? 'text-foreground' : 'text-foreground/60'
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
