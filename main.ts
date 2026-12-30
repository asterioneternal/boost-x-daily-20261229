import { copyFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";

const botDirectory = process.env.MAKEFUN_BOT_DIR ?? import.meta.dirname;
const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const source = path.join(botDirectory, "POSTS.json");
const target = path.join(outputDirectory, "POSTS.json");

function validatePosts(config: unknown): string[] {
  if (typeof config !== "object" || config === null) {
    throw new Error("the top-level JSON value must be an object");
  }

  const { posts } = config as { posts?: unknown };
  if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
    throw new Error("posts must be an array containing 1 to 4 HTTPS URL strings");
  }

  for (const [index, post] of posts.entries()) {
    if (typeof post !== "string") {
      throw new Error(`posts[${index}] must be a string`);
    }

    let url: URL;
    try {
      url = new URL(post);
    } catch {
      throw new Error(`posts[${index}] is not a valid URL`);
    }

    if (url.protocol !== "https:") {
      throw new Error(`posts[${index}] must use the HTTPS protocol`);
    }
  }

  return posts;
}

let posts: string[];
try {
  posts = validatePosts(JSON.parse(await readFile(source, "utf8")));
} catch (error) {
  console.error(`Invalid POSTS.json: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}

try {
  await mkdir(outputDirectory, { recursive: true });
  await copyFile(source, target);
  console.log(`Copied ${posts.length} post(s) to ${target}`);
} catch (error) {
  console.error(`Could not copy POSTS.json to ${target}: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}
