import type { NextFunction, Request, Response } from "express";
import { getFirst } from "../utils/query.ts";
import { searchResults } from "../services/search.service.ts";

export async function getResults(req: Request, res: Response, next: NextFunction)
{
    try{
        const q = req.query as Record<string, string | string[] | undefined>;

        const searchVal = String(getFirst(q.q) ?? "").trim()
        const data = await searchResults(searchVal)

        res.status(200).json(data)

    }
    catch(err)
    {
        next(err)
    }
}