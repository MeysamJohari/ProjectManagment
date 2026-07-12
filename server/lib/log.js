// Log format helpers. The implementation now lives in the shared module so the
// server and client can never drift apart (KNOWN_ISSUES rule J / AGENT.md §3.9).
// This file re-exports it to keep existing server import paths stable.
export {
  statusChangeLine,
  focusStartLine,
  focusStopLine,
  noteLine,
  workEntryLine,
  parseLogLine,
  findLogSectionRange,
  parseLogFromBody,
  rebuildLogRawLine,
  replaceLogLineAt,
  clearLogSectionContent,
  splitLogLines,
  isLogEntryStart,
} from '../../shared/log.js';
