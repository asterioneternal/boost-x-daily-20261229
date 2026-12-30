import { copyFile, mkdir } from "node:fs/promises";
import path from "node:path";

const botDirectory = process.env.MAKEFUN_BOT_DIR ?? import.meta.dirname;
const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const source = path.join(botDirectory, "POSTS.json");
const target = path.join(outputDirectory, "POSTS.json");

await mkdir(outputDirectory, { recursive: true });
await copyFile(source, target);
