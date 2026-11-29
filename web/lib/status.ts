// Plain words for the status values the API sends. Never show the raw value.

const TEST_STATUS: Record<string, string> = {
  draft: "Draft",
  printed: "Printed",
  key_review: "Checking the key",
  ready: "Key ready",
  grading: "Grading",
  approved: "Approved",
};

const BATCH_STATUS: Record<string, string> = {
  uploaded: "Waiting to be read",
  processing: "Reading the scans",
  ready: "Ready to grade",
  grading: "Grading",
  graded: "Graded",
  failed: "Reading failed",
  discarded: "Discarded",
};

export const testStatusText = (s: string) => TEST_STATUS[s] ?? "Unknown";
export const batchStatusText = (s: string) => BATCH_STATUS[s] ?? "Unknown";
