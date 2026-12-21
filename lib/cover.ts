import { existsSync } from "node:fs";
import { join } from "node:path";

// Só no servidor, durante o build: a capa aparece quando o arquivo existir.
export const hasCover = (cover: string) => existsSync(join(process.cwd(), "public", cover));
