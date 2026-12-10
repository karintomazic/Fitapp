import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error(
    "DATABASE_URL isn't set. Add the connection string from Neon to your environment variables (in Vercel under Settings → Environment Variables), then redeploy.",
  );
}

const sql = neon(databaseUrl);

export const db = drizzle(sql, { schema });
