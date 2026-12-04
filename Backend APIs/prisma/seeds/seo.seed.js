'use strict';

const BASE = process.env.STUDENT_APP_URL ?? 'http://localhost:3000';

/** Default SEO rows for the student Next.js marketing site. */
const STUDENT_SEO_PAGES = [
  {
    pagePath: '/',
    metaTitle: 'CiaoNest Pakistan — Find Your Perfect Home Near Campus',
    metaDescription:
      "Pakistan's trusted student accommodation platform. Discover verified hostels, apartments, and rooms near your university.",
    metaKeywords:
      'CiaoNest, student housing, hostel, Pakistan, university accommodation, verified listings',
    canonicalUrl: BASE,
    ogType: 'website',
    schemaType: 'WebSite',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'CiaoNest',
      url: BASE,
    },
  },
  {
    pagePath: '/properties',
    metaTitle: 'Browse Student Housing | CiaoNest Pakistan',
    metaDescription:
      'Browse verified student housing near universities in Pakistan. Filter by budget, area, and facilities on the map.',
    canonicalUrl: `${BASE}/properties`,
    schemaType: 'CollectionPage',
  },
  {
    pagePath: '/properties/[slug]',
    metaTitle: '{{propertyTitle}} | Student Housing | CiaoNest',
    metaDescription:
      '{{propertyTitle}} — verified student housing on CiaoNest. View rent, location, amenities, and contact the landlord.',
    canonicalUrl: `${BASE}/properties/{{slug}}`,
    schemaType: 'Accommodation',
  },
  {
    pagePath: '/about',
    metaTitle: 'About CiaoNest | Student Accommodation Pakistan',
    metaDescription: 'Learn how CiaoNest helps students find verified housing near campus across Pakistan.',
    canonicalUrl: `${BASE}/about`,
    schemaType: 'AboutPage',
  },
  {
    pagePath: '/contact',
    metaTitle: 'Contact CiaoNest | Student Housing Support',
    metaDescription: 'Get in touch with the CiaoNest team for listings, accounts, and partnerships.',
    canonicalUrl: `${BASE}/contact`,
  },
  {
    pagePath: '/help',
    metaTitle: 'Help Center | CiaoNest',
    metaDescription: 'FAQs and guides for finding student accommodation on CiaoNest.',
    canonicalUrl: `${BASE}/help`,
  },
  {
    pagePath: '/terms',
    metaTitle: 'Terms of Service | CiaoNest',
    metaDescription: 'CiaoNest terms of service for students and landlords.',
    canonicalUrl: `${BASE}/terms`,
  },
  {
    pagePath: '/policies',
    metaTitle: 'Privacy Policy | CiaoNest',
    metaDescription: 'How CiaoNest collects and uses your data.',
    canonicalUrl: `${BASE}/policies`,
  },
  {
    pagePath: '/support',
    metaTitle: 'Support | CiaoNest',
    metaDescription: 'Student support and resources from CiaoNest.',
    canonicalUrl: `${BASE}/support`,
  },
  {
    pagePath: '/blog',
    metaTitle: 'Blog | Student Housing Tips & Guides | CiaoNest',
    metaDescription:
      'Tips, guides, and news for students finding verified housing near campus across Pakistan.',
    metaKeywords: 'CiaoNest blog, student housing tips, hostel guides, Pakistan',
    canonicalUrl: `${BASE}/blog`,
    ogType: 'website',
    schemaType: 'Blog',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: 'CiaoNest Blog',
      url: `${BASE}/blog`,
      description: 'Student housing tips, guides, and news from CiaoNest Pakistan.',
    },
    breadcrumbJson: {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: BASE },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${BASE}/blog` },
      ],
    },
  },
  {
    pagePath: '/careers',
    metaTitle: 'Careers | CiaoNest Pakistan',
    metaDescription:
      'Explore full-time, contract, internship, and part-time roles at CiaoNest.',
    canonicalUrl: `${BASE}/careers`,
  },
];

/**
 * @param {import('@prisma/client').PrismaClient} prisma
 */
async function seedSeo(prisma) {
  for (const page of STUDENT_SEO_PAGES) {
    const pagePath = page.pagePath.startsWith('/') ? page.pagePath : `/${page.pagePath}`;

    await prisma.seoPageMetadata.upsert({
      where: { pagePath },
      create: {
        pagePath,
        metaTitle: page.metaTitle,
        metaDescription: page.metaDescription,
        metaKeywords: page.metaKeywords ?? null,
        canonicalUrl: page.canonicalUrl ?? null,
        ogTitle: page.ogTitle ?? page.metaTitle,
        ogDescription: page.ogDescription ?? page.metaDescription,
        ogImage: page.ogImage ?? null,
        ogType: page.ogType ?? 'website',
        twitterCard: 'summary_large_image',
        twitterTitle: page.twitterTitle ?? page.metaTitle,
        twitterDescription: page.twitterDescription ?? page.metaDescription,
        schemaType: page.schemaType ?? 'WebPage',
        structuredData: page.structuredData ?? null,
        breadcrumbJson: page.breadcrumbJson ?? null,
        isActive: true,
      },
      // Keep template paths active so listing pages always resolve SEO
      update: {
        isActive: true,
        metaTitle: page.metaTitle,
        metaDescription: page.metaDescription,
        canonicalUrl: page.canonicalUrl ?? null,
        ogTitle: page.ogTitle ?? page.metaTitle,
        ogDescription: page.ogDescription ?? page.metaDescription,
        twitterTitle: page.twitterTitle ?? page.metaTitle,
        twitterDescription: page.twitterDescription ?? page.metaDescription,
        schemaType: page.schemaType ?? 'WebPage',
      },
    });
  }
}

module.exports = { seedSeo, STUDENT_SEO_PAGES };
