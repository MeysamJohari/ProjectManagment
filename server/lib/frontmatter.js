import fs from 'node:fs/promises';
import matter from 'gray-matter';

const FRONTMATTER_READ_LIMIT = 16 * 1024;

/**
 * Read YAML frontmatter without loading the full file body when possible.
 * Falls back to a full read if the closing `---` is not in the first chunk.
 */
export async function readFrontmatter(fileAbs) {
  const fh = await fs.open(fileAbs, 'r');
  try {
    const buf = Buffer.alloc(FRONTMATTER_READ_LIMIT);
    const { bytesRead } = await fh.read(buf, 0, FRONTMATTER_READ_LIMIT, 0);
    const chunk = buf.slice(0, bytesRead).toString('utf8');
    if (!chunk.startsWith('---')) return {};

    const closeIdx = chunk.indexOf('\n---', 3);
    if (closeIdx === -1) {
      const full = await fs.readFile(fileAbs, 'utf8');
      return matter(full).data || {};
    }

    const block = `${chunk.slice(0, closeIdx + 4)}\n`;
    return matter(block).data || {};
  } finally {
    await fh.close();
  }
}
