import { AUTHOR } from "@/lib/brand";

/**
 * The name of the person who started the project, linked to his site. The
 * only exception to "noreferrer": the link sends the origin
 * ("https://croom.to", never a path or a query), so that his site can see
 * where its visitors come from.
 */
export default function AuthorLink({ className }: { className?: string }) {
  return (
    <a href={AUTHOR.url} rel="author" referrerPolicy="origin" className={className}>
      {AUTHOR.name}
    </a>
  );
}
