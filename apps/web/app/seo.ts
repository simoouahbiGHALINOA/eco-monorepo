import { Metadata } from 'next';
import { seoConfig } from './seo-config';

export const metadata: Metadata = {
  title: {
    template: seoConfig.title.template,
    default: seoConfig.title.default,
  },
  description: seoConfig.description,
  keywords: seoConfig.keywords,
  openGraph: {
    type: seoConfig.openGraph.type as any,
    locale: seoConfig.openGraph.locale,
    siteName: seoConfig.openGraph.siteName,
    title: seoConfig.openGraph.title,
    description: seoConfig.openGraph.description,
    url: seoConfig.openGraph.url,
  },
  twitter: {
    card: seoConfig.twitter.card as any,
    title: seoConfig.twitter.title,
    description: seoConfig.twitter.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};
