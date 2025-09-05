import React, { useEffect } from 'react';

const SitemapPage: React.FC = () => {
  useEffect(() => {
    // Set content type for XML
    document.querySelector('meta[name="robots"]')?.setAttribute('content', 'noindex');
  }, []);

  const baseUrl = window.location.origin;
  const lastmod = new Date().toISOString().split('T')[0];

  const urls = [
    { loc: '/', priority: '1.0' },
    { loc: '/calculators/mortgage-payoff-calculator', priority: '0.9' },
    { loc: '/calculators/heloc-calculator', priority: '0.9' },
    { loc: '/calculators/business-loan-calculator', priority: '0.9' },
    { loc: '/calculators/auto-loan-calculator', priority: '0.9' },
    { loc: '/calculators/personal-loan-calculator', priority: '0.9' },
    { loc: '/loan-calculation-guide', priority: '0.9' }
  ];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${urls.map(url => `
  <url>
    <loc>${baseUrl}${url.loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${url.priority}</priority>
  </url>`).join('')}
</urlset>`;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-4">Sitemap</h1>
      <pre className="bg-gray-100 p-4 rounded-lg overflow-auto text-sm">
        {sitemap}
      </pre>
    </div>
  );
};

export default SitemapPage;