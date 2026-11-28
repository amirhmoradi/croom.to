// French typography at display time: the space before ": ; ? !" and inside
// guillemets becomes non-breaking (U+202F, a narrow space), so punctuation
// never drops alone onto the next line of a title. Source texts keep ordinary
// spaces (easier to write and to review).

export function frenchSpaces(text: string) {
  return text.replace(/ ([:;?!»])/g, "\u202F$1").replace(/« /g, "«\u202F");
}

/** A displayed title: adjusted in French only. */
export const displayTitle = (lang: string, text: string) => (lang === "fr" ? frenchSpaces(text) : text);
