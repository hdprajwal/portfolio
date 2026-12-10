import path from 'node:path';
import createMDX from '@next/mdx';

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: { viewTransition: true },
  // Lets phones on the LAN load dev assets and HMR.
  allowedDevOrigins: ['10.0.0.95'],
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'assets.hdprajwal.dev',
        port: '',
        pathname: '/**',
      },
    ],
  },
  async redirects() {
    return [
      { source: '/tils', destination: '/blog', permanent: true },
      // Removed pages Google still crawls; send their link equity somewhere useful instead of 404ing.
      { source: '/about', destination: '/', permanent: true },
      { source: '/now', destination: '/', permanent: true },
      {
        source: '/projects/:slug(devassist-ai|podcast-creator|network-power-monitor)',
        destination: '/projects',
        permanent: true,
      },
    ];
  },
  async headers() {
    // Markdown mirrors duplicate the HTML pages; keep them out of search results.
    // Matched on the requested path, so markdown negotiated at canonical URLs (e.g. `/`) is unaffected.
    const noindex = [{ key: 'X-Robots-Tag', value: 'noindex' }];
    return [
      { source: '/md/:path*', headers: noindex },
      { source: '/:type(blog|projects|tils)/:slug.md', headers: noindex },
      { source: '/resume.md', headers: noindex },
    ];
  },
  async rewrites() {
    return [
      { source: '/blog/:slug.md', destination: '/md/blog/:slug' },
      { source: '/projects/:slug.md', destination: '/md/projects/:slug' },
      { source: '/tils/:slug.md', destination: '/md/tils/:slug' },
      { source: '/resume.md', destination: '/md/resume' },
    ];
  },
};

// Compiles app/ MDX (incl. blog/TIL posts); plugins are strings because Turbopack needs serializable options.
const withMDX = createMDX({
  options: {
    remarkPlugins: [['remark-gfm'], ['remark-frontmatter']],
    rehypePlugins: [[path.join(import.meta.dirname, 'lib/mdx/rehype-code.mjs')]],
  },
});

export default withMDX(nextConfig);
