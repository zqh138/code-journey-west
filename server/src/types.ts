import type { Request } from "express";

export type JwtUser = { userId: string };

export type AuthedRequest = Request & { user?: JwtUser };

