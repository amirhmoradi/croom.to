import { Fragment } from "react";
import { AUTHOR } from "@/lib/brand";
import AuthorLink from "@/components/AuthorLink";

/**
 * Plain text of a guide, a comparison or a page. React escapes everything;
 * the only transformation: each mention of the founder's name becomes a link
 * to his site.
 */
export default function Prose({ text }: { text: string }) {
  const parts = text.split(AUTHOR.name);
  if (parts.length === 1) return text;
  return parts.map((part, i) => (
    <Fragment key={i}>
      {i > 0 && <AuthorLink className="text-link underline underline-offset-2 hover:no-underline" />}
      {part}
    </Fragment>
  ));
}
