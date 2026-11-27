import type { MetadataRoute } from "next";

/** Админку не индексируем. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
