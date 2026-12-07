import { ObjectId } from "mongodb"

import { getCollection, SETTINGS_ID } from "@/lib/content/collections"
import { settingsSchema } from "@/lib/content/schemas"
import { connectMongo, db } from "@/lib/db"

// All database reads/writes for site content. Admin API routes call the write
// functions (after requireAdminApi); public pages read through lib/content/queries.js.

const toPlain = ({ _id, createdAt, updatedAt, ...doc }) => ({
  id: String(_id),
  ...doc,
  createdAt: createdAt ? new Date(createdAt).toISOString() : null,
  updatedAt: updatedAt ? new Date(updatedAt).toISOString() : null,
})

export function isValidId(id) {
  return typeof id === "string" && ObjectId.isValid(id) && String(new ObjectId(id)) === id
}

async function collection(name) {
  await connectMongo()
  return db.collection(name)
}

export async function listItems(name, { publishedOnly = false } = {}) {
  const config = getCollection(name)
  const filter = publishedOnly && config.hasPublished ? { published: true } : {}
  const docs = await (await collection(name)).find(filter).sort({ order: 1, _id: 1 }).toArray()
  return docs.map(toPlain)
}

export async function getItem(name, id) {
  const doc = await (await collection(name)).findOne({ _id: new ObjectId(id) })
  return doc ? toPlain(doc) : null
}

// Returns { item } or { errors } (field → message) or { notFound: true }.
export async function createItem(name, input) {
  const config = getCollection(name)
  const col = await collection(name)
  const last = await col.find({}, { projection: { order: 1 } }).sort({ order: -1 }).limit(1).next()
  const parsed = config.schema.safeParse({ ...input, order: last ? last.order + 1 : 0 })
  if (!parsed.success) return { issues: parsed.error }
  const duplicate = await findDuplicate(col, config, parsed.data)
  if (duplicate) return { duplicate }
  const now = new Date()
  const { insertedId } = await col.insertOne({ ...parsed.data, createdAt: now, updatedAt: now })
  return { item: await getItem(name, String(insertedId)) }
}

// Partial updates (e.g. publish toggle) are merged with the stored doc, then the
// whole result is validated, so a write can never leave an invalid document.
export async function updateItem(name, id, input) {
  const config = getCollection(name)
  const col = await collection(name)
  const existing = await col.findOne({ _id: new ObjectId(id) })
  if (!existing) return { notFound: true }
  const { _id, createdAt, updatedAt, ...stored } = existing
  const parsed = config.schema.safeParse({ ...stored, ...input, order: stored.order })
  if (!parsed.success) return { issues: parsed.error }
  const duplicate = await findDuplicate(col, config, parsed.data, existing._id)
  if (duplicate) return { duplicate }
  await col.updateOne({ _id: existing._id }, { $set: { ...parsed.data, updatedAt: new Date() } })
  return { item: await getItem(name, id) }
}

export async function deleteItem(name, id) {
  const { deletedCount } = await (await collection(name)).deleteOne({ _id: new ObjectId(id) })
  return deletedCount > 0
}

// Swap `order` with the neighbour above or below.
export async function moveItem(name, id, direction) {
  const col = await collection(name)
  const current = await col.findOne({ _id: new ObjectId(id) })
  if (!current) return { notFound: true }
  const isUp = direction === "up"
  const neighbour = await col
    .find({ order: isUp ? { $lt: current.order } : { $gt: current.order } })
    .sort({ order: isUp ? -1 : 1 })
    .limit(1)
    .next()
  if (!neighbour) return { item: toPlain(current) }
  await col.updateOne({ _id: current._id }, { $set: { order: neighbour.order, updatedAt: new Date() } })
  await col.updateOne({ _id: neighbour._id }, { $set: { order: current.order, updatedAt: new Date() } })
  return { item: toPlain({ ...current, order: neighbour.order }) }
}

async function findDuplicate(col, config, data, excludeId) {
  const value = data[config.uniqueField]
  if (!value) return null
  const filter = { [config.uniqueField]: value }
  if (excludeId) filter._id = { $ne: excludeId }
  return (await col.findOne(filter, { projection: { _id: 1 } })) ? config.uniqueField : null
}

export async function getSettingsDoc() {
  const doc = await (await collection("settings")).findOne({ _id: SETTINGS_ID })
  if (!doc) return null
  const { _id, createdAt, updatedAt, ...settings } = doc
  return settings
}

export async function saveSettings(input) {
  const parsed = settingsSchema.safeParse(input)
  if (!parsed.success) return { issues: parsed.error }
  await (await collection("settings")).updateOne(
    { _id: SETTINGS_ID },
    { $set: { ...parsed.data, updatedAt: new Date() }, $setOnInsert: { createdAt: new Date() } },
    { upsert: true }
  )
  return { settings: parsed.data }
}
