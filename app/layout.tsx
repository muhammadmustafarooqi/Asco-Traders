import type { Metadata } from 'next';
import { Sora, Manrope } from 'next/font/google';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { WhatsAppFloatingButton } from '@/components/WhatsAppFloatingButton';
import '../styles/globals.css';

import { ScrollProgressBar } from '@/components/ScrollProgressBar';
import { siteConfig } from '@/lib/site';

const sora = Sora({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-sora',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-manrope',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: 'ASCO Traders | Premium LED Rope, Profile & Track Lights in Pakistan',
    template: '%s | ASCO Traders',
  },
  description:
    'ASCO Traders delivers premium LED lighting solutions in Pakistan. Explore high-efficiency rope lights, connectors, aluminium profile channels, accessories, and track lights.',
  keywords: [
    'LED rope light Pakistan',
    '220V LED rope light',
    'LED profile light Pakistan',
    'aluminium LED channel',
    'magnetic track light Pakistan',
    'LED connectors and accessories',
    'ASCO Traders',
    'ASCO Innovative Technologies',
    'architectural lighting Pakistan',
  ],
  authors: [{ name: 'ASCO Innovative Technologies', url: siteConfig.siteUrl }],
  creator: 'ASCO Innovative Technologies',
  publisher: 'ASCO Innovative Technologies',
  alternates: {
    canonical: siteConfig.siteUrl,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/favicon.png',
    shortcut: '/favicon.png',
    apple: '/favicon.png',
  },
  openGraph: {
    title: 'ASCO Traders | Premium LED Rope, Strip & Profile Lights in Pakistan',
    description:
      'Premium LED lighting solutions for modern homes, commercial spaces, and architectural applications across Pakistan.',
    url: siteConfig.siteUrl,
    siteName: 'ASCO Traders',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: '/asco_separate_images_webp/01_modern_house_hero.webp',
        width: 1200,
        height: 630,
        alt: 'ASCO Traders Premium LED Architectural Lighting',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ASCO Traders | Premium LED Rope, Strip & Profile Lights in Pakistan',
    description:
      'Premium LED lighting solutions for modern homes, commercial spaces, and architectural applications across Pakistan.',
    images: ['/asco_separate_images_webp/01_modern_house_hero.webp'],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'ASCO Innovative Technologies',
  alternateName: 'Asco Traders',
  url: siteConfig.siteUrl,
  logo: `${siteConfig.siteUrl}/logo.png`,
  email: siteConfig.email,
  contactPoint: [
    {
      '@type': 'ContactPoint',
      telephone: siteConfig.phones[0].tel,
      contactType: 'customer service',
      areaServed: 'PK',
      availableLanguage: ['English', 'Urdu'],
    },
  ],
  address: {
    '@type': 'PostalAddress',
    addressCountry: 'PK',
  },
  sameAs: siteConfig.socialLinks.map((s) => s.url),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${sora.variable} ${manrope.variable} scroll-smooth`}
      suppressHydrationWarning
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className="min-h-screen flex flex-col bg-bg text-ink font-sans antialiased selection:bg-accent/30 selection:text-ink"
        suppressHydrationWarning
      >
        <ScrollProgressBar />
        <Navbar />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
        <WhatsAppFloatingButton />
      </body>
    </html>
  );
}
