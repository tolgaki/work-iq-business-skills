import { checker, date, integer, requireFact, rows } from "./common.mjs";

export default checker(import.meta.url, ({ obligations }) => ({
  obligations: rows(obligations).map(({ id, basis, confirmed, trigger, offsetDays }) => {
    if (basis !== "calendar" || confirmed !== true) return { id, status: "counsel review" };
    const deadline = date(trigger);
    deadline.setUTCDate(deadline.getUTCDate() + integer(offsetDays, "calendar offset"));
    requireFact(Number.isFinite(deadline.valueOf()) && deadline.getUTCFullYear() >= 1 && deadline.getUTCFullYear() <= 9999,
      "Deadline outside supported range");
    return { id, trigger, offsetDays, candidateDate: deadline.toISOString().slice(0, 10) };
  }),
}));
