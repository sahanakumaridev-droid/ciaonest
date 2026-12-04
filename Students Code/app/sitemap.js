import { fetchPublicBlogs } from "@/lib/seo/fetchPublicBlog";
import { fetchPublicPropertySlugs } from "@/lib/seo/fetchPublicPropertySlugs";
import { getSiteUrl } from "@/lib/seo/siteUrl";

export default async function sitemap() {
  const SITE_URL = getSiteUrl();

  const staticRoutes = [
    "",
    "/properties",
    "/blog",
    "/careers",
    "/about",
    "/contact",
    "/help",
    "/support",
    "/terms",
    "/policies",
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "/blog" ? "daily" : "weekly",
    priority: path === "" ? 1 : path === "/blog" ? 0.8 : 0.7,
  }));

  const blogs = await fetchPublicBlogs();
  const blogRoutes = blogs.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: post.updatedAt ? new Date(post.updatedAt) : new Date(),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const properties = await fetchPublicPropertySlugs();
  const propertyRoutes = properties.map((pr) => ({
    url: `${SITE_URL}/properties/${pr.slug}`,
    lastModified: pr.updatedAt ? new Date(pr.updatedAt) : new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...blogRoutes, ...propertyRoutes];
}
