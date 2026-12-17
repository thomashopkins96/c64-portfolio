import { LineKind, type OutputLine } from "./types";

/**
 * Authentic C64 BASIC messages. The double space in "?SYNTAX  ERROR" is how
 * the real machine prints them.
 */
export const C64Error = {
  Syntax: "?SYNTAX  ERROR",
  FileNotFound: "?FILE NOT FOUND  ERROR",
  MissingFileName: "?MISSING FILE NAME  ERROR",
  DeviceNotPresent: "?DEVICE NOT PRESENT  ERROR",
} as const;
export type C64Error = (typeof C64Error)[keyof typeof C64Error];

export const READY = "READY.";

export const output = (text: string): OutputLine => ({ kind: LineKind.Output, text });
export const error = (text: C64Error): OutputLine => ({ kind: LineKind.Error, text });
