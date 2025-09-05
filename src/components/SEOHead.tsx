import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOHeadProps {
  title: string;
  description: string;
  keywords?: string;
  canonicalUrl?: string;
  structuredData?: object | object[];
}

const SEOHead: React.FC<SEOHeadProps> = ({
  title,
  description,
  keywords = 'loan calculator, mortgage calculator, finance calculator, payment calculator',
  canonicalUrl,
  structuredData
}) => {
  const fullTitle = `${title} | FinanceCalc`;
  const currentUrl = window.location.origin + window.location.pathname;
  
  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="robots" content="index, follow" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      
      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={currentUrl} />
      
      {/* Twitter */}
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      
      {/* Canonical URL */}
      <link rel="canonical" href={canonicalUrl || currentUrl} />
      
      {/* Structured Data */}
      {structuredData && Array.isArray(structuredData) && structuredData.map((sd, idx) => (
        <script key={idx} type="application/ld+json">
          {JSON.stringify(sd)}
        </script>
      ))}
      {structuredData && !Array.isArray(structuredData) && (
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      )}
    </Helmet>
  );
};

export default SEOHead;