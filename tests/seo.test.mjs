import { expect, it } from "vitest";
import robots from "../app/robots";
import sitemap from "../app/sitemap";
import { getAllPosts } from "../lib/blog";
import { CREEM_SUCCESS_URL, OAUTH_CALLBACK_URL } from "../lib/site";
import {
  buildFaqPageJsonLd, buildSoftwareApplicationJsonLd, englishFaqs,
  homeMetadata, pricingMetadata, siteMetadata,
} from "../lib/seo";

const origin = "https://www.folioscope.live";

it("lists every editorial article and indexable public page exactly once", () => {
  const blogEntries = getAllPosts().map(({ slug, meta }) => ({
    url: origin + "/blog/" + slug,
    lastModified: meta.date + "T00:00:00Z",
  }));
  const entries = sitemap();
  const routes = ["", "/pricing", "/contact", "/blog"].map(path => origin + path);
  expect(entries.map(p => p.url).sort()).toEqual([...routes, ...blogEntries.map(p => p.url)].sort());
  for (const post of blogEntries) {
    expect(entries.find(page => page.url === post.url)).toMatchObject(post);
  }
});

it("advertises the www sitemap without changing crawl exclusions", () => {
  const policy = robots();
  expect(policy.sitemap).toBe(origin + "/sitemap.xml");
  expect(policy.rules.userAgent).toBe("*");
  expect(policy.rules.disallow).toEqual(["/dashboard", "/api"]);
  for (const page of sitemap()) {
    expect(policy.rules.disallow.some(prefix => new URL(page.url).pathname.startsWith(prefix))).toBe(false);
  }
});

it("keeps the existing OAuth and Creem return URLs", () => {
  expect(OAUTH_CALLBACK_URL).toBe("https://folioscope.live/auth/callback");
  expect(CREEM_SUCCESS_URL).toBe("https://folioscope.live/dashboard?checkout=success");
});

it("keeps canonical URLs page-specific and consistent across social metadata", () => {
  expect(siteMetadata.metadataBase.origin).toBe(origin);
  expect(siteMetadata.alternates?.canonical).toBeUndefined();
  for (const [metadata, path] of [[homeMetadata, "/"], [pricingMetadata, "/pricing"]]) {
    expect(metadata.alternates.canonical).toBe(origin + path);
    expect(metadata.openGraph.url).toBe(metadata.alternates.canonical);
    expect(metadata.twitter.description).toBe(metadata.description);
  }
});

it("describes the free and monthly USD offers with an explicit billing unit", () => {
  const app = buildSoftwareApplicationJsonLd();
  expect(app).toMatchObject({ "@context": "https://schema.org", "@type": "SoftwareApplication", applicationCategory: "FinanceApplication", url: origin });
  expect(app.offers.map(o => [o.name, Number(o.price), o.priceCurrency, o.url])).toEqual([
    ["Free", 0, "USD", origin + "/pricing"], ["Pro", 9.9, "USD", origin + "/pricing"],
  ]);
  expect(app.offers[1].priceSpecification.referenceQuantity).toMatchObject({ value: 1, unitCode: "MON" });
});

it("builds six FAQ entities from the reusable English copy", () => {
  const faq = buildFaqPageJsonLd();
  expect(faq["@type"]).toBe("FAQPage");
  expect(faq.mainEntity).toHaveLength(6);
  expect(faq.mainEntity).toEqual(englishFaqs.map(({ question, answer }) => ({
    "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer },
  })));
});
