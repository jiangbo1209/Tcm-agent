import records from "./literature.json";

export function pdfRecords(kind) {
  return records
    .filter(record => record.kind === kind)
    .map(record => ({
      ...record,
      status: "review",
      updated_at: "2026-12-26",
    }));
}
