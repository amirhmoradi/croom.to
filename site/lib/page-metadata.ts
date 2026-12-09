// Metadata of a page that exists at /<lang><suffix> in every language:
// title, description, canonical, hreflang alternates and Open Graph.

import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { ogImage, pageAlternates, SITE_META, SITE_URL, type Lang, type PageMeta } from "@/lib/site-meta";

// The share image is the language's (public/og/<lang>.png) unless the page has its own; X's card takes the same image,
// with its alt text, from the Open Graph tags.
export function pageMetadata(
  lang: Lang,
  suffix: string,
  m: PageMeta,
  type: "website" | "article" = "website",
  image: ReturnType<typeof ogImage> = ogImage(lang),
): Metadata {
  const path = `/${lang}${suffix}`;
  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: path, languages: pageAlternates(suffix) },
    openGraph: {
      images: [image],
      type,
      siteName: BRAND,
      locale: SITE_META[lang].ogLocale,
      url: `${SITE_URL}${path}`,
      title: m.title,
      description: m.description,
    },
  };
}

/** Locale used to write a date in each language (Arabic keeps Latin digits). */
export const DATE_LOCALE: Record<Lang, string> = {
  en: "en-US",
  fr: "fr-FR",
  de: "de-DE",
  es: "es-ES",
  pt: "pt-BR",
  nl: "nl-NL",
  ja: "ja-JP",
  zh: "zh-CN",
  ar: "ar-u-nu-latn",
  fa: "fa-IR",
  id: "id-ID",
};

/** "2026-11-28" → "November 28, 2026", in the page's language. */
export const longDate = (iso: string, lang: Lang) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString(DATE_LOCALE[lang], { dateStyle: "long" });
