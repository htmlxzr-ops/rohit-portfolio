import { neon } from "@neondatabase/serverless";
import "dotenv/config";

const sql = neon(process.env.DATABASE_URL);

async function main() {
  await sql`ALTER TABLE posts ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW()`;
  await sql`UPDATE posts SET updated_at = created_at WHERE updated_at IS NULL`;
  console.log("updated_at column added.");
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
