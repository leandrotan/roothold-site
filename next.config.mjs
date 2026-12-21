/** @type {import('next').NextConfig} */
// Static export for Cloudflare Pages. Security headers live in public/_headers,
// and the form endpoint lives in functions/api/submit.ts (a Pages Function).
const nextConfig = {
  output: 'export',
  images: { unoptimized: true },
  poweredByHeader: false,
  trailingSlash: false,
};
export default nextConfig;
