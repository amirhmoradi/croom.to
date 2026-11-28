import { LANG_CODES } from "@/lib/site-meta";

/**
 * English pages with no language in the address (x-default: "/"): a browser
 * in another language is sent straight to the page in its language (/fr…),
 * before anything is drawn, so it never shows a few seconds of English or an
 * English title. The saved preference comes first (choosing English in the
 * menu keeps it), then the browser's language. Crawlers, which have no
 * preference, keep the English page. "?…" and "#…" are kept. This is an
 * inline script: allowed by its sha256 hash (scripts/gen-headers.mjs), like
 * the others.
 *
 * `suffix`: the path under the language ("/guides"), empty for the home page.
 */
/**
 * A value as a JavaScript literal that is safe inside an inline <script>:
 * JSON, with the characters that could end the script element or a line of it
 * written as escapes. The values here are the site's own (a path, the list of
 * languages); this keeps the script whole whatever they come to hold.
 */
function literal(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function langRedirectScript(suffix = ""): string {
  const to = suffix ? `"/"+l+${literal(suffix)}` : `"/"+l`;
  return `(function(){try{var L=${literal(LANG_CODES)},s=null;try{s=localStorage.getItem("lang")}catch(e){}
var n=(navigator.language||"").toLowerCase(),l="en";if(s&&L.indexOf(s)>=0){l=s}else if(n.indexOf("in")===0){l="id"}else{for(var i=0;i<L.length;i++){if(n.indexOf(L[i])===0){l=L[i];break}}}
if(l!=="en")location.replace(${to}+location.search+location.hash)}catch(e){}})();`;
}
