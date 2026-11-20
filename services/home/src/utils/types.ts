import type { Request } from "express";

export type JwtUser = {
  user_id?: string;
  role?: string;
  iat?: number;
  purpose?: string;
  exp?: number;
};

export type RequestAuth = Request & {
  user?: JwtUser | null;
}