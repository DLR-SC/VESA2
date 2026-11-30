// Logs each OAI proxy step to the server console
export type OaiDebugPhase =
  | "request"
  | "negotiate"
  | "fetch"
  | "parse"
  | "map"
  | "response"
  | "error";

export function oaiDebug(phase: OaiDebugPhase, message: string, data?: Record<string, any>): void {
  console.log(`\x1b[90m[oai:${phase}]\x1b[0m ${message}`, data ?? "");
}
