import type { PortfolioContent } from "@/content/portfolio";
import { buildDirectory } from "@/lib/disk";
import { allFiles } from "@/lib/siteFiles";
import { output } from "../messages";
import type { OutputLine } from "../types";

/** The disk directory as terminal lines; shared by LIST and LOAD "$",8. */
export function directoryLines(content: PortfolioContent): OutputLine[] {
  const dir = buildDirectory(content.name, allFiles(content));
  return [
    output(dir.header),
    ...dir.rows.map((row) => output(`${row.blocks}"${row.name}"${row.padding}${row.type}`)),
    output(dir.footer),
  ];
}
