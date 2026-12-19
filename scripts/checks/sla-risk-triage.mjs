import { checker, integer, requireFact, rows } from "./common.mjs";

export default checker(import.meta.url, ({ clocks }) => {
  const results = rows(clocks, (c) => `${c.id}:${c.kind}`).map(({ id, kind, state, minutes, warning }) => {
    requireFact(["response", "resolution"].includes(kind), "Check clock kind");
    let status = ["paused", "satisfied", "breached"].includes(state) ? state : "unknown";
    if (state === "active" && minutes != null) {
      integer(minutes, "remaining service minutes");
      if (minutes < 0) status = "breached";
      else if (warning != null) status = minutes <= integer(warning, "warning threshold", 0) ? "at risk" : "outside warning";
    }
    return { id, kind, status };
  });
  return { cases: new Set(results.map((r) => r.id)).size, clocks: results };
});
