import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function requireFact(condition, reason) {
  if (!condition) throw new Error(reason);
}

export function integer(value, label, min = Number.MIN_SAFE_INTEGER) {
  requireFact(Number.isSafeInteger(value) && value >= min, `Invalid ${label}`);
  return value;
}

export function date(value, timestamp = false) {
  const pattern = timestamp ? /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/ : /^\d{4}-\d\d-\d\d$/;
  requireFact(typeof value === "string" && pattern.test(value), "Use a valid ISO date or UTC timestamp");
  const parsed = new Date(value);
  const expected = timestamp ? value.replace(/Z$/, ".000Z") : `${value}T00:00:00.000Z`;
  requireFact(Number.isFinite(parsed.valueOf()) && parsed.toISOString() === expected, "Use a valid ISO date or UTC timestamp");
  return parsed;
}

export function rows(items, key = (r) => r.id) {
  requireFact(Array.isArray(items), "Expected a verified list");
  const seen = new Set();
  for (const r of items) {
    requireFact(typeof r?.id === "string" && r.id.trim(), "Missing record ID");
    const id = key(r);
    requireFact(!seen.has(id), `Duplicate record: ${id}`);
    seen.add(id);
  }
  return items;
}

export function checker(url, calculate) {
  function check(input) {
    requireFact(input?.complete === true, "Coverage incomplete; withhold conclusion");
    requireFact(Array.isArray(input.sources) && input.sources.length > 0 &&
      input.sources.every((s) => typeof s === "string" && s.trim()), "Missing source references");
    return { ...calculate(input), sources: input.sources };
  }
  if (process.argv[1] && pathToFileURL(process.argv[1]).href === url) {
    try {
      console.log(JSON.stringify(check(JSON.parse(readFileSync(0, "utf8"))), null, 2));
    } catch (error) {
      console.error(JSON.stringify({ status: "withheld", reason: error.message }));
      process.exitCode = 1;
    }
  }
  return check;
}
