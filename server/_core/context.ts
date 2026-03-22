import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import { sdk } from "./sdk";
import * as db from "../db";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
  isAuthenticated: boolean;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;
  let isAuthenticated = false;

  try {
    user = await sdk.authenticateRequest(opts.req);
    isAuthenticated = true;
  } catch (error) {
    // Authentication is optional for public procedures.
    // Create a default anonymous user for public access
    try {
      await db.upsertUser({
        openId: "anonymous-public-user",
        name: "Anonymous User",
        email: null,
        loginMethod: "public",
      });
      user = await db.getUserByOpenId("anonymous-public-user");
      isAuthenticated = false;
    } catch (anonError) {
      console.warn("[Context] Failed to create anonymous user:", anonError);
      user = null;
      isAuthenticated = false;
    }
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
    isAuthenticated,
  };
}
