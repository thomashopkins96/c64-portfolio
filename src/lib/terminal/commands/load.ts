import { buildDirectory, type DiskFile } from "@/lib/disk";
import { allFiles, findFile } from "@/lib/siteFiles";
import { C64Error, error, output } from "../messages";
import { EffectType, type Command, type CommandResult, type OutputLine } from "../types";

/** C64 device numbers: 1 is the Datasette tape drive, 8 the first disk drive. */
export const Device = {
  Tape: 1,
  Disk: 8,
} as const;
export type Device = (typeof Device)[keyof typeof Device];

/** How long to show the LOADING lines before navigating. Tape is slow. */
export const LOAD_DELAY_MS: Record<Device, number> = {
  [Device.Tape]: 2500,
  [Device.Disk]: 800,
};

/** The disk directory pseudo-file: LOAD "$",8 lists the disk. */
const DIRECTORY_FILE = "$";
/** Wildcard for "the first file", used by a bare tape LOAD. */
const FIRST_FILE = "*";

/**
 * LOAD "<NAME>"[,device[,secondary]]
 *
 * Like the real machine, the device defaults to 1 (tape), so leaving off
 * ",8" gets you "PRESS PLAY ON TAPE" before the page loads. Only devices
 * 1 and 8 are "plugged in"; anything else is ?DEVICE NOT PRESENT.
 */
export const loadCommand: Command = {
  name: "LOAD",
  description: "LOAD A PAGE",
  usage: 'LOAD "NAME",8',
  run(args, ctx) {
    const [name = "", deviceArg] = args;

    const device = parseDevice(deviceArg);
    if (device === undefined) return fail(C64Error.Syntax);
    if (device === null) return fail(C64Error.DeviceNotPresent);

    const files = allFiles(ctx.content);

    if (device === Device.Disk) {
      if (name === "") return fail(C64Error.MissingFileName);
      if (name === DIRECTORY_FILE) return { lines: listDirectory(ctx.content.name, files) };
    }
    return loadFile(name, device, files);
  },
};

/**
 * Missing arg -> tape (the C64 default). Returns `undefined` for non-numbers
 * (a syntax error) and `null` for a valid number with no drive attached.
 */
function parseDevice(arg: string | undefined): Device | null | undefined {
  if (arg === undefined) return Device.Tape;
  const n = Number(arg);
  if (arg.trim() === "" || !Number.isInteger(n)) return undefined;
  return n === Device.Tape || n === Device.Disk ? n : null;
}

function loadFile(name: string, device: Device, files: readonly DiskFile[]): CommandResult {
  const isTape = device === Device.Tape;
  const lines: OutputLine[] = isTape ? [output("PRESS PLAY ON TAPE"), output("OK")] : [];

  // A bare tape LOAD prints just "SEARCHING" and takes the first file.
  lines.push(output(name ? `SEARCHING FOR ${name.toUpperCase()}` : "SEARCHING"));
  const file = findFile(files, name || FIRST_FILE);
  if (!file) return { lines: [...lines, error(C64Error.FileNotFound)] };

  // Only the tape drive announces FOUND <NAME>; the disk goes straight to LOADING.
  if (isTape) lines.push(output(`FOUND ${file.name}`));
  lines.push(output("LOADING"));

  return {
    lines,
    effects: [{ type: EffectType.Navigate, href: file.href, delayMs: LOAD_DELAY_MS[device] }],
  };
}

function fail(message: C64Error): CommandResult {
  return { lines: [error(message)] };
}

function listDirectory(diskName: string, files: readonly DiskFile[]): OutputLine[] {
  const dir = buildDirectory(diskName, files);
  return [
    output(dir.header),
    ...dir.rows.map((row) => output(`${row.blocks}"${row.name}"${row.padding}${row.type}`)),
    output(dir.footer),
  ];
}
