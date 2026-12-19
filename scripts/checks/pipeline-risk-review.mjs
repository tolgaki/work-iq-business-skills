import { checker, date, requireFact, rows } from "./common.mjs";

export default checker(import.meta.url, ({ deals }) => ({
  deals: rows(deals).map(({ id, category, close, buyerReview, meetingConfirmed }) => {
    requireFact(typeof category === "string" && category.trim(), "Missing recorded forecast category");
    const target = date(close);
    const status = !buyerReview ? "buyer date unknown" : date(buyerReview) > target ? "close at risk" :
      meetingConfirmed === true ? "no date conflict" : "confirm next step";
    return { id, category, status };
  }),
}));
