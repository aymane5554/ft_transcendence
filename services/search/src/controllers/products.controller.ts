import type { NextFunction, Request, Response } from "express";
import { getFirst } from "../utils/query.ts";
import { listProducts } from "../services/products.service.ts";

export async function getProducts(req: Request, res: Response, next: NextFunction) {
  try {
    const q = req.query as Record<string, string | string[] | undefined>;
    const isGlobal = getFirst(q.region) === "global";
    const parsedPage = Number(q.curr_page);

    const data = await listProducts({
      search: (getFirst(q.search) ?? "").trim(),
      verified: getFirst(q.verified) === "true" ? true : undefined,
      inStock: getFirst(q.in_stock) === "true" ? true : undefined,
      region: isGlobal ? undefined : getFirst(q.region),
      city: isGlobal ? undefined : getFirst(q.city),
      sort: getFirst(q.Sort),
      page: Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1,
    });

    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
}