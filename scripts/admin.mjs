// Manage the admin allowlist (the "admins" collection).
//   npm run admin:add -- you@example.com
//   npm run admin:remove -- you@example.com
//   npm run admin:list
// Reads MONGODB_URI from .env (node --env-file=.env).
import { MongoClient } from "mongodb"

import { ADMINS_COLLECTION, DB_NAME } from "../lib/db-config.js"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const USAGE = "Usage: npm run admin:add -- email | npm run admin:remove -- email | npm run admin:list"

function readEmail(raw) {
  const email = String(raw || "").trim().toLowerCase()
  if (!EMAIL_PATTERN.test(email)) {
    console.error(`Not a valid email: "${raw ?? ""}"\n${USAGE}`)
    process.exit(1)
  }
  return email
}

async function addAdmin(db, email) {
  const admins = db.collection(ADMINS_COLLECTION)
  await admins.createIndex({ email: 1 }, { unique: true })
  const result = await admins.updateOne({ email }, { $setOnInsert: { email, createdAt: new Date() } }, { upsert: true })
  console.log(result.upsertedCount ? `Added admin: ${email}` : `Already an admin: ${email}`)
}

// Removing an admin also deletes their Better Auth user, sessions and linked
// accounts, so they are signed out everywhere and can't get back in.
async function removeAdmin(db, email) {
  const { deletedCount } = await db.collection(ADMINS_COLLECTION).deleteOne({ email })
  const user = await db.collection("user").findOne({ email })
  if (user) {
    const userIds = [user._id, String(user._id)]
    await db.collection("session").deleteMany({ userId: { $in: userIds } })
    await db.collection("account").deleteMany({ userId: { $in: userIds } })
    await db.collection("user").deleteOne({ _id: user._id })
  }
  console.log(deletedCount ? `Removed admin: ${email}${user ? " (and signed them out)" : ""}` : `Not an admin: ${email}`)
}

async function listAdmins(db) {
  const admins = await db.collection(ADMINS_COLLECTION).find({}, { sort: { createdAt: 1 } }).toArray()
  if (!admins.length) {
    console.log("No admins yet. Add one with: npm run admin:add -- you@example.com")
    return
  }
  for (const admin of admins) console.log(`${admin.email}  (added ${admin.createdAt?.toISOString?.().slice(0, 10) ?? "?"})`)
}

async function main() {
  const [command, arg] = process.argv.slice(2)
  if (!process.env.MONGODB_URI) {
    console.error("MONGODB_URI is missing. Run this from the project root where .env lives.")
    process.exit(1)
  }
  if (!["add", "remove", "list"].includes(command)) {
    console.error(USAGE)
    process.exit(1)
  }

  const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
  try {
    await client.connect()
    const db = client.db(DB_NAME)
    if (command === "add") await addAdmin(db, readEmail(arg))
    if (command === "remove") await removeAdmin(db, readEmail(arg))
    if (command === "list") await listAdmins(db)
  } catch (error) {
    console.error("Admin script failed:", error?.name || "Error")
    process.exitCode = 1
  } finally {
    await client.close()
  }
}

main()
