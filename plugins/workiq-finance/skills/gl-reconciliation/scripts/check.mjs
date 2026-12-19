import { checker, integer, rows, requireFact } from "./common.mjs";

function detail(lines, control, label) {
  const amounts = new Map();
  let total = 0;
  for (const { id, amount } of rows(lines)) {
    total = integer(total + integer(amount, `${label} line`), `${label} total`);
    amounts.set(id, amount);
  }
  requireFact(total === control, `${label} rows do not tie to the control total`);
  return amounts;
}

export default checker(import.meta.url, ({ ledger, statement, ledgerRows, statementRows, items }) => {
  const gap = integer(integer(ledger, "ledger") - integer(statement, "statement"), "gap");
  const differences = [];
  if (ledgerRows !== undefined || statementRows !== undefined) {
    const left = detail(ledgerRows, ledger, "Ledger");
    const right = detail(statementRows, statement, "Statement");
    for (const id of new Set([...left.keys(), ...right.keys()])) {
      const delta = integer((left.get(id) ?? 0) - (right.get(id) ?? 0), "line difference");
      if (delta !== 0 || !left.has(id) || !right.has(id)) differences.push({ id, delta });
    }
  }
  const byId = new Map(differences.map((r) => [r.id, r]));
  let explained = 0;
  const unsupported = [];
  for (const item of rows(items)) {
    requireFact(typeof item.supported === "boolean", "Verify item support");
    if (!item.supported) {
      unsupported.push(item.id);
      continue;
    }
    if (ledgerRows !== undefined) {
      const line = byId.get(item.id);
      requireFact(line && line.delta === item.amount, `Support does not match difference: ${item.id}`);
      line.explained = true;
    }
    explained = integer(explained + integer(item.amount, "amount"), "explained total");
  }
  const residual = integer(gap - explained, "residual");
  const open = residual !== 0 || unsupported.length > 0 || differences.some((r) => !r.explained);
  return { gap, explained, residual, unsupported, differences, status: open ? "investigate" : "balanced" };
});
