import { getMdxPages } from '../lib/mdx';
import { getSafeISODate } from '../lib/dateUtils';

export default function sitemap() {
  const baseUrl = "https://karotools.in";
  
  const routes = [
    { path: "", priority: 1.0, freq: "weekly" },
    { path: "/tools", priority: 0.9, freq: "monthly" },
    { path: "/blog", priority: 0.9, freq: "daily" },
    { path: "/guides", priority: 0.9, freq: "daily" },
    { path: "/gst-calculator", priority: 0.9, freq: "monthly" },
    { path: "/gst-calculator/18-percent-gst-calculator", priority: 0.8, freq: "monthly" },
    { path: "/gst-calculator/5-percent-gst-calculator", priority: 0.8, freq: "monthly" },
    { path: "/gst-calculator/reverse-gst-calculator", priority: 0.8, freq: "monthly" },
    { path: "/gst-calculator/inclusive-exclusive-gst-calculator", priority: 0.8, freq: "monthly" },
    { path: "/gst-calculator/gst-calculator-for-freelancers", priority: 0.8, freq: "monthly" },
    { path: "/invoice-generator", priority: 0.9, freq: "monthly" },
    { path: "/late-gst-penalty-calculator", priority: 0.8, freq: "monthly" },
    { path: "/tax-calculator", priority: 0.9, freq: "monthly" },
    { path: "/advance-tax-calculator", priority: 0.8, freq: "monthly" },
    { path: "/44ada-tax-calculator", priority: 0.8, freq: "monthly" },
    { path: "/freelance-rate-calculator", priority: 0.8, freq: "monthly" },
    { path: "/salary-vs-freelance", priority: 0.8, freq: "monthly" },
    { path: "/fire-calculator", priority: 0.8, freq: "monthly" },
    { path: "/sip-calculator", priority: 0.8, freq: "monthly" },
    { path: "/upwork-fiverr-fee-calculator-india", priority: 0.9, freq: "monthly" },
    { path: "/tools/tax-calendar-india-2026", priority: 0.8, freq: "monthly" },
    { path: "/author/dax-patel", priority: 0.6, freq: "monthly" },
    { path: "/about", priority: 0.6, freq: "monthly" },
    { path: "/methodology", priority: 0.6, freq: "monthly" },
    { path: "/sources", priority: 0.6, freq: "monthly" },
    { path: "/editorial-policy", priority: 0.5, freq: "monthly" },
    { path: "/disclaimer", priority: 0.5, freq: "monthly" },
    { path: "/contact", priority: 0.5, freq: "yearly" },
    { path: "/privacy-policy", priority: 0.5, freq: "yearly" },
    { path: "/terms", priority: 0.5, freq: "yearly" },
  ];

  const sitemapItems = routes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    changeFrequency: route.freq,
    priority: route.priority,
  }));

  const blogPosts = getMdxPages('blog');
  const guidePosts = getMdxPages('guides');

  [...blogPosts, ...guidePosts].forEach(post => {
    // Exclude redirected routes explicitly
    if (post.path === '/guides/gst-return-due-dates-calendar') return;
    
    const item = {
      url: `${baseUrl}${post.path}`,
      changeFrequency: "monthly",
      priority: 0.7,
    };

    const validDate = getSafeISODate(post.date);
    if (validDate) {
      item.lastModified = validDate;
    }

    sitemapItems.push(item);
  });

  return sitemapItems;
}
