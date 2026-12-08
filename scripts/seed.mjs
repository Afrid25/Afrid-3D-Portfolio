// Import the portfolio's original content into MongoDB.
//   npm run seed
// Idempotent: items are matched on a natural key (slug, name, title, legacyId)
// and only inserted when missing, so running it again never duplicates or
// overwrites anything edited in /admin.
import { readFileSync } from "node:fs"

import { MongoClient } from "mongodb"

import { DB_NAME } from "../lib/db-config.js"
import {
  certificateSchema,
  journeySchema,
  projectSchema,
  settingsSchema,
  skillSchema,
  testimonialSchema,
  videoSchema,
} from "../lib/content/schemas.js"

const SETTINGS_ID = "site"
const data = JSON.parse(readFileSync(new URL("./seed-data.json", import.meta.url), "utf8"))

const COLLECTIONS = [
  { name: "projects", schema: projectSchema, key: "slug" },
  { name: "skills", schema: skillSchema, key: "name" },
  { name: "journey", schema: journeySchema, key: "title" },
  { name: "certificates", schema: certificateSchema, key: "legacyId" },
  { name: "videos", schema: videoSchema, key: "youtubeId" },
  { name: "testimonials", schema: testimonialSchema, key: "name" },
]

function validate(schema, value, label) {
  const parsed = schema.safeParse(value)
  if (parsed.success) return parsed.data
  const issue = parsed.error.issues[0]
  throw new Error(`${label}: ${issue.path.join(".") || "value"}: ${issue.message}`)
}

async function seedSettings(db) {
  const settings = validate(settingsSchema, data.settings, "settings")
  const now = new Date()
  const result = await db
    .collection("settings")
    .updateOne({ _id: SETTINGS_ID }, { $setOnInsert: { ...settings, createdAt: now, updatedAt: now } }, { upsert: true })
  return { inserted: result.upsertedCount, existing: 1 - result.upsertedCount }
}

async function seedCollection(db, { name, schema, key }) {
  const items = (data[name] || []).map((item, index) => validate(schema, item, `${name}[${index}]`))
  const col = db.collection(name)
  await col.createIndex({ [key]: 1 }, { unique: true })
  await col.createIndex({ order: 1 })
  let inserted = 0
  for (const item of items) {
    const now = new Date()
    const result = await col.updateOne({ [key]: item[key] }, { $setOnInsert: { ...item, createdAt: now, updatedAt: now } }, { upsert: true })
    inserted += result.upsertedCount
  }
  return { inserted, existing: items.length - inserted, total: await col.countDocuments() }
}

async function main() {
  if (!process.env.MONGODB_URI) {
    console.error("MONGODB_URI is missing. Run this from the project root where .env lives.")
    process.exit(1)
  }
  const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
  try {
    await client.connect()
    const db = client.db(DB_NAME)
    const settings = await seedSettings(db)
    console.log(`settings      inserted ${settings.inserted}, already there ${settings.existing}`)
    for (const config of COLLECTIONS) {
      const result = await seedCollection(db, config)
      console.log(`${config.name.padEnd(13)} inserted ${result.inserted}, already there ${result.existing}, total ${result.total}`)
    }
  } catch (error) {
    console.error("Seed failed:", error.message)
    process.exitCode = 1
  } finally {
    await client.close()
  }
}

main()
