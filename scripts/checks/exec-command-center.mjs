import { checker, date, integer, requireFact, rows } from "./common.mjs";

export default checker(import.meta.url, ({ decisions }) => {
  const open = rows(decisions).filter((r) => {
    requireFact(typeof r.open === "boolean", "Confirm decision state");
    return r.open;
  });
  const ranked = [], unverified = [], proposedDelegation = [];
  for (const { id, dueUtc, impact, executiveOnly } of open) {
    if (executiveOnly === false) proposedDelegation.push(id);
    else if (executiveOnly !== true || !dueUtc || impact == null) unverified.push(id);
    else {
      date(dueUtc, true);
      ranked.push({ id, dueUtc, impact: integer(impact, "impact rank", 0) });
    }
  }
  ranked.sort((a, b) => a.dueUtc.localeCompare(b.dueUtc) || b.impact - a.impact);
  return { ranked, proposedDelegation, unverified };
});
