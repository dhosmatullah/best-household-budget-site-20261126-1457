// Entry point for this household budget site submission.
//
// The job here is deliberately narrow: take the static site that lives
// beside this file, mirror it into whatever output directory the
// caller asks for, and then ask the vendored dossier builder to
// describe that mirrored copy. Nothing is fetched, nothing is
// timestamped, and nothing is randomised, so two runs over the same
// input should always leave behind exactly the same dossier.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// Where this file sits on disk. Deriving it from the module URL
// keeps the script honest when it is launched from a different
// working directory than its own.
const homeDir = dirname(fileURLToPath(import.meta.url));

// The caller picks the destination through the environment. When
// they say nothing, fall back to the conventional location.
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(destination, { recursive: true });

// Count regular files below a directory. Directories themselves are
// walked through but never tallied, because the summary is meant to
// describe payload, not scaffolding.
function tallyFiles(folder: string): number {
  let total = 0;
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    const full = join(folder, entry.name);
    if (entry.isDirectory()) {
      total += tallyFiles(full);
    } else if (entry.isFile()) {
      total += 1;
    }
  }
  return total;
}

// Mirror one named folder from beside this file into the output
// directory and report how many files the copy carried across.
// A missing source is treated as empty rather than fatal at this
// stage; the dossier step below is the one that validates shape.
function mirrorFolder(name: string): number {
  const source = join(homeDir, name);
  if (!existsSync(source) || !statSync(source).isDirectory()) {
    return 0;
  }
  const target = join(destination, name);
  cpSync(source, target, { recursive: true });
  return tallyFiles(target);
}

const appCopied = mirrorFolder("app");
const shotsCopied = mirrorFolder("screenshots");
const filesCopied = appCopied + shotsCopied;

// Describe the mirrored tree, not the original, so the dossier
// reflects exactly what a reviewer would receive. The limits here
// are the competition caps for text, screenshots and app size.
const dossierBytes = buildDossier(destination, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});

writeFileSync(join(destination, "dossier.json"), dossierBytes);

// One plain line, stable from run to run, that says what happened.
// Breaking the total down by folder makes a lopsided copy — say, an
// empty screenshots folder — obvious at a glance in the run log.
console.log(
  `copied ${filesCopied} files (app ${appCopied}, screenshots ${shotsCopied}); dossier ${dossierBytes.length} bytes`,
);
