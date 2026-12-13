import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { siteConfig } from '../../data/site';

export const SEO = ({ title, description, url, image, type = 'website', noindex = false }) => {
  const { pathname } = useLocation();
  const seoTitle = title ? `${title} | ${siteConfig.name}` : siteConfig.seoTitle;
  const seoDescription = description || siteConfig.seoDescription;
  // Canonical must be the page's own URL, otherwise every page points at the homepage.
  const path = url ?? pathname;
  const seoUrl = path === '/' ? `${siteConfig.url}/` : `${siteConfig.url}${encodeURI(path.replace(/\/$/, ''))}`;
  const seoImage = `${siteConfig.url}${encodeURI(image || siteConfig.ogImage)}`;

  return (
    <Helmet>
      {/* Standard Meta Tags */}
      <title>{seoTitle}</title>
      <meta name="description" content={seoDescription} />
      <meta name="author" content={siteConfig.name} />
      {noindex ? <meta name="robots" content="noindex, follow" /> : <meta name="robots" content="index, follow, max-image-preview:large" />}
      {!noindex && <link rel="canonical" href={seoUrl} />}

      {/* OpenGraph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={siteConfig.name} />
      <meta property="og:url" content={seoUrl} />
      <meta property="og:title" content={seoTitle} />
      <meta property="og:description" content={seoDescription} />
      <meta property="og:image" content={seoImage} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={seoUrl} />
      <meta name="twitter:title" content={seoTitle} />
      <meta name="twitter:description" content={seoDescription} />
      <meta name="twitter:image" content={seoImage} />
    </Helmet>
  );
};
