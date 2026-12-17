import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/staff", "/patient-intake", "/pay", "/api/"],
    },
    sitemap: "https://therightfoodplate.in/sitemap.xml",
  };
}
