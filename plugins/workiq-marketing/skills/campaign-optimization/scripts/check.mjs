import { checker, integer, requireFact } from "./common.mjs";

export default checker(import.meta.url, ({ baseline, current, comparable, minimum }) => {
  integer(minimum, "minimum sample", 1);
  if (comparable !== true || baseline?.mature !== true || current?.mature !== true) {
    return { status: "hold", reason: "incomparable or immature cohorts" };
  }
  for (const cohort of [baseline, current]) {
    integer(cohort.visitors, "visitors", 0);
    requireFact(integer(cohort.conversions, "converted visitors", 0) <= cohort.visitors, "Conversions exceed visitors");
  }
  if (Math.min(baseline.visitors, current.visitors) < minimum) return { status: "hold", reason: "insufficient sample" };
  const before = 100 * baseline.conversions / baseline.visitors;
  const after = 100 * current.conversions / current.visitors;
  const round = (n) => Number(n.toFixed(4));
  return { status: "descriptive only", baselinePct: round(before), currentPct: round(after), changePoints: round(after - before) };
});
