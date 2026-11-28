import HomeApp from "@/components/HomeApp";
import { langRedirectScript } from "@/lib/lang-redirect";

// The root (x-default, English): a browser in another language is sent
// straight to /fr, /ja… (see lib/lang-redirect.ts).
const REDIRECT = langRedirectScript();

export default function Home() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: REDIRECT }} />
      <HomeApp />
    </>
  );
}
