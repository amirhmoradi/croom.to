// The project's identity: name, domain, repository, people, and the chain of
// authorship the AGPL asks for (§5a: a modified work credits where it comes
// from). Single source for the header, footer, metadata and JSON-LD.
// Never add "use client" here (the server layout imports this file).

export const BRAND = "Croom";
export const SITE_URL = "https://croom.to";
export const REPO_URL = "https://github.com/amirhmoradi/croom.to";

/** Where this website's own source lives (AGPL §13: every visitor can get the code). */
export const SITE_SOURCE_URL = `${REPO_URL}/tree/main/site`;

/** The contact form posts JSON here, and nowhere else (see public/_headers, connect-src). */
export const CONTACT_ENDPOINT = "https://contact.croom.to/submit";

/** Who builds the project. Each mention of the name links to his site (see AuthorLink). */
export const AUTHOR = { name: "Amir Moradi", url: "https://amirmoradi.com" } as const;

/**
 * The people and projects Croom stands on are thanked in one file of the repository, and nowhere on the site:
 * the footer has one small link to it.
 */
export const ACKNOWLEDGEMENTS_URL = `${REPO_URL}/blob/main/ACKNOWLEDGEMENTS.md`;

/** What the site itself shows and credits: its icons and its typeface. */
export const CREDITS = {
  lucide: { name: "Lucide", url: "https://lucide.dev" },
  lexend: { name: "Lexend", url: "https://www.lexend.com" },
} as const;

/** The website's code is a modified version of Cachety's (AGPL-3.0-only): see NOTICE. */
export const UPSTREAM = { name: "Cachety", url: "https://cachety.com" } as const;

/** Status colors of the door sign. For the product motif only, never for text on paper. */
export const STATUS = { free: "#1fa971", soon: "#e8a013", busy: "#e5484d" } as const;

/** The quick start's two lines, typed on the room computer (docs/quick-start.md in the repository). */
export const INSTALL_COMMAND =
  "curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash\nsudo reboot";

/** What a room talks to besides your own network: names, the same in every language. */
export const TALKS_TO = ["Zoom", "Google", "Microsoft 365", "GitHub"] as const;
