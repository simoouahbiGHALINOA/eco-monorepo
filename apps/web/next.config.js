/**
 * Next.js headers to relax CSP for Google Fonts when intentionally used.
 * We disable this header in development because Next's dev runtime uses
 * inline scripts and eval for hot reload / refresh.
 */
const isProduction = process.env.NODE_ENV === 'production';

module.exports = {
  experimental: {
    allowedDevOrigins: ['192.168.11.111'],
  },
  async headers() {
    if (!isProduction) {
      return [];
    }

    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value:
              "default-src 'self'; " +
              "connect-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com; " +
              "script-src 'self' 'unsafe-inline'; " +
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
              "font-src 'self' https://fonts.gstatic.com; " +
              "img-src 'self' data:;",
          },
        ],
      },
    ];
  },
};
