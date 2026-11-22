import type { Request } from "express";

export type JwtUser = {
  user_id: string;
  role: string;
  iat: number;
  exp: number;
  purpose: string;
};

export type RequestAuth = Request & {
  user?: JwtUser | null;
}