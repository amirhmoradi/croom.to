"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { detectLang, type Lang } from "@/lib/i18n";
import { SITE_COPY } from "@/lib/site-copy";
import { readPref } from "@/lib/storage";

export default function NotFound() {
  // Prerendered in English (a single static 404 page); the visitor's language
  // is applied after mount, as on the root.
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => {
    setLang(detectLang(readPref("lang"), navigator.language));
  }, []);
  const t = SITE_COPY[lang].notFound;

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3">
      <h1 className="text-5xl font-bold">404</h1>
      <p className="text-lg text-ink-2">{t.message}</p>
      <Link href={`/${lang}`} className="text-link underline hover:no-underline">
        {t.back}
      </Link>
    </div>
  );
}
