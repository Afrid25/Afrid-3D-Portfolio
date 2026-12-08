import { MongoClient } from "mongodb"

import { DB_NAME } from "@/lib/db-config"

const MONGODB_URI = process.env.MONGODB_URI
if (!MONGODB_URI) {
  throw new Error("MONGODB_URI is missing. Add it to .env (see .env.example).")
}

// One client per server instance (Vercel function / dev server), reused by every
// request and never closed. globalThis keeps it across dev hot reloads and across
// route bundles that load this module separately.
const globalForMongo = globalThis
export const mongoClient =
  globalForMongo.portfolioMongoClient ?? new MongoClient(MONGODB_URI, { appName: "afrid-portfolio" })
globalForMongo.portfolioMongoClient = mongoClient

export const db = mongoClient.db(DB_NAME)

// connect() returns at once when already connected, shares one attempt between
// concurrent callers, and builds a fresh topology after a failed attempt
// (otherwise every later query fails with "Topology is closed"). Call it before DB work.
export async function connectMongo() {
  await mongoClient.connect()
}

// Start connecting at cold start; a failure is retried on the next request.
connectMongo().catch((error) => {
  console.error("MongoDB connection failed, retrying on the next request:", error instanceof Error ? error.message : error)
})
