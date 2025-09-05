import React from 'react';

const RobotsPage: React.FC = () => {
  const baseUrl = window.location.origin;
  
  const robotsTxt = `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /*?calculator=
Sitemap: ${baseUrl}/sitemap.xml`;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-4">Robots.txt</h1>
      <pre className="bg-gray-100 p-4 rounded-lg overflow-auto text-sm">
        {robotsTxt}
      </pre>
    </div>
  );
};

export default RobotsPage;