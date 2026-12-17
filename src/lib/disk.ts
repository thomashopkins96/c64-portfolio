/**
 * Builds a C64 disk directory listing (the output of LOAD "$",8 / LIST):
 *
 *   0 "YOUR NAME       " 64 2A
 *   3    "PROJECTS"         PRG
 *   658 BLOCKS FREE.
 *
 * Pure data in, strings out; the DiskDirectory component only renders it.
 */

/** A 1541 disk block holds 254 data bytes; a formatted disk has 664 free. */
export const BLOCK_BYTES = 254;
export const DISK_BLOCKS = 664;
const NAME_WIDTH = 16; // C64 file names are at most 16 characters

export interface DiskFile {
  name: string;
  href: string;
  /** Text the "file" represents, used to compute its size in blocks. */
  text: string;
}

export interface DirectoryRow {
  blocks: string;
  name: string;
  /** Spaces after the closing quote so the type column lines up. */
  padding: string;
  href: string;
  type: "PRG";
}

export interface Directory {
  header: string;
  rows: DirectoryRow[];
  footer: string;
}

export function toBlocks(text: string): number {
  // TextEncoder counts UTF-8 bytes, not JS string length (é is 2 bytes).
  const bytes = new TextEncoder().encode(text).length;
  return Math.max(1, Math.ceil(bytes / BLOCK_BYTES));
}

export function buildDirectory(diskName: string, files: readonly DiskFile[]): Directory {
  const rows = files.map((file): DirectoryRow => {
    const name = file.name.toUpperCase().slice(0, NAME_WIDTH);
    return {
      blocks: String(toBlocks(file.text)).padEnd(5),
      name,
      padding: " ".repeat(NAME_WIDTH - name.length + 1),
      href: file.href,
      type: "PRG",
    };
  });

  const used = rows.reduce((sum, row) => sum + Number(row.blocks), 0);
  const label = diskName.toUpperCase().slice(0, NAME_WIDTH).padEnd(NAME_WIDTH);

  return {
    header: `0 "${label}" 64 2A`,
    rows,
    footer: `${Math.max(0, DISK_BLOCKS - used)} BLOCKS FREE.`,
  };
}
