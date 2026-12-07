import type { Metadata } from 'next';
import { siteConfig } from '@/lib/site';
import { AboutHero } from '@/components/AboutHero';
import { AboutStory } from '@/components/AboutStory';
import { StayUpdated } from '@/components/StayUpdated';
import { GlowDivider } from '@/components/GlowDivider';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Learn about ASCO Innovative Technologies, Pakistan’s premier manufacturer and distributor of direct mains LED rope lights, neon flex, and modern architectural lighting systems.',
  alternates: {
    canonical: `${siteConfig.siteUrl}/about`,
  },
  openGraph: {
    title: 'About Us | ASCO Traders',
    description:
      'Learn about ASCO Innovative Technologies, Pakistan’s premier manufacturer and distributor of direct mains LED rope lights, neon flex, and modern architectural lighting systems.',
    url: `${siteConfig.siteUrl}/about`,
    siteName: 'ASCO Traders',
    type: 'website',
    images: ['/asco_separate_images_webp/about/about-asco-page.webp'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About Us | ASCO Traders',
    description:
      'Learn about ASCO Innovative Technologies, Pakistan’s premier manufacturer and distributor of direct mains LED rope lights, neon flex, and modern architectural lighting systems.',
    images: ['/asco_separate_images_webp/about/about-asco-page.webp'],
  },
};

export default function AboutPage() {
  return (
    <>
      {/* 1. About Hero with about-asco-page.webp */}
      <AboutHero />

      {/* Decorative glowing rope-light divider */}
      <GlowDivider />

      {/* 2. Our Story, Stats, Mission, Vision & Values with futuristic neon background */}
      <AboutStory />

      {/* Decorative glowing rope-light divider */}
      <GlowDivider />

      {/* 3. Call to Action Banner */}
      <section
        aria-label="Call to Action - Partner with ASCO"
        className="relative w-full max-w-full py-10 sm:py-16 lg:py-20 bg-[#000613] overflow-x-clip"
      >
        {/* Ambient radial glow behind card */}
        <div
          className="absolute inset-0 pointer-events-none opacity-35"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 50% 50%, rgba(6, 161, 255, 0.22) 0%, transparent 75%)',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-7xl xl:max-w-[1536px] mx-auto px-5 sm:px-6 lg:px-8">
          <StayUpdated variant="cta" />
        </div>
      </section>
    </>
  );
}
