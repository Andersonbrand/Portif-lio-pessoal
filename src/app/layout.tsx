import React from 'react';
import type { Metadata, Viewport } from 'next';
import '../styles/tailwind.css';
import { ThemeProvider } from '@/context/ThemeContext';

export const viewport: Viewport = {
    width: 'device-width',
    initialScale: 1,
    viewportFit: 'cover',
    themeColor: '#161412',
};

export const metadata: Metadata = {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
    title: 'Anderson Brandão — Desenvolvedor Full-Stack',
    description: 'Portfólio de Anderson Brandão, desenvolvedor Full-Stack com React, Node.js e Supabase. Landingpages, sistemas web e sites responsivos.',
    openGraph: {
        title: 'Anderson Brandão — Desenvolvedor Full-Stack',
        description: 'Landingpages, sistemas web e sites responsivos com HTML, CSS, JavaScript, React e Supabase.',
        locale: 'pt_BR',
        type: 'website',
        siteName: 'Anderson.dev',
    },
    authors: [{ name: 'Anderson Brandão' }],
    icons: {
        icon: [
            { url: '/favicon.svg?v=2', type: 'image/svg+xml' },
            { url: '/favicon.ico?v=2', sizes: 'any' }
        ],
        apple: [
            { url: '/apple-touch-icon.png?v=2' }
        ],
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="pt-BR">
            <body>
                <ThemeProvider>
                    {children}
                </ThemeProvider>
            </body>
        </html>
    );
}