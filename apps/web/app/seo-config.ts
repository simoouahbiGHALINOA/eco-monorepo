const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://eco.ai';

export const seoConfig = {
  title: {
    template: '%s | ECO - Ecosystem for AI Intelligence',
    default: 'ECO - Ecosystem for AI Intelligence',
  },
  description: 'ECO is a comprehensive ecosystem for AI Intelligence, providing advanced tools for agent orchestration, spatial intelligence, and autonomous evolution.',
  keywords: 'AI, Artificial Intelligence, Agent Orchestration, Spatial Intelligence, Autonomous Evolution, ECO Ecosystem',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'ECO',
    title: 'ECO - Ecosystem for AI Intelligence',
    description: 'Comprehensive ecosystem for AI Intelligence, providing advanced tools for agent orchestration, spatial intelligence, and autonomous evolution.',
    url: SITE_URL,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ECO - Ecosystem for AI Intelligence',
    description: 'Comprehensive ecosystem for AI Intelligence, providing advanced tools for agent orchestration, spatial intelligence, and autonomous evolution.',
  },
};
