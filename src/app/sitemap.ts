import type { MetadataRoute } from "next";
import { exams } from "@/lib/content";

const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://padhle-bhai-three.vercel.app";
const now = new Date();

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/desk`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/exams`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/resources`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/install`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/sponsors`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/merchant-navy`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/intro`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/welcome`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/login`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/disclaimer`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const examRoutes: MetadataRoute.Sitemap = exams.map((exam) => ({
    url: `${base}/exams/${exam.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...examRoutes];
}
