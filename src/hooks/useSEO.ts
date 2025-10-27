import { useEffect } from 'react';

interface SeoOptions {
  title?: string;
  description?: string;
  keywords?: string[];
  imageUrl?: string;
  type?: 'website' | 'article';
}

const DEFAULT_TITLE = '概念词典 | Gainian Cidian';
const SITE_NAME = '概念词典';

function setMetaTag(
  attribute: 'name' | 'property',
  key: string,
  value?: string
) {
  if (!value) return;
  let element = document.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`
  );
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', value);
}

export function useSEO({
  title,
  description,
  keywords,
  imageUrl,
  type = 'website',
}: SeoOptions = {}) {
  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE_NAME}` : DEFAULT_TITLE;
    document.title = fullTitle;

    if (description) {
      setMetaTag('name', 'description', description);
      setMetaTag('property', 'og:description', description);
    }

    if (keywords?.length) {
      setMetaTag('name', 'keywords', keywords.join(', '));
    }

    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('property', 'og:site_name', SITE_NAME);
    setMetaTag('property', 'og:type', type);

    if (imageUrl) {
      setMetaTag('property', 'og:image', imageUrl);
    }
  }, [title, description, keywords, imageUrl, type]);
}

export default useSEO;
