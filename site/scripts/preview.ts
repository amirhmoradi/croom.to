// `bun run preview`: serves the export (out/) on http://127.0.0.1:4180 the
// way a static host does, with the headers of out/_headers.
// `bun run preview folder` resolves addresses the other way hosts do it (a
// folder wins over a file of the same name), to check both.

import { join } from "node:path";
import { startServer } from "../e2e/helpers/server";

const mode = process.argv[2] === "folder" ? "folder" : "file";
const port = Number(process.env.PORT ?? 4180);
const server = startServer(join(import.meta.dir, "..", "out"), { port, mode });
console.log(`preview: ${server.origin} (${mode} first). Ctrl+C to stop.`);
