import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Emit a fully static site into ./out for GitHub Pages.
  output: 'export',
  // /privacy-policy -> /privacy-policy/index.html (served without .html by Pages).
  trailingSlash: true,
  // No image optimisation server on Pages; images are pre-optimised in public/image.
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default withNextIntl(nextConfig);
