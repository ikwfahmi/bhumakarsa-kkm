import { z } from 'zod';
import { CONTENT_KINDS } from './types';

export const idSchema = z.string().uuid();
export const kindSchema = z.enum(CONTENT_KINDS);
export const visibilitySchema = z.enum(['internal', 'public']);
const uuidPart = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
export const mediaPathSchema = z.string().regex(new RegExp(`^${uuidPart}/${uuidPart}\\.(webp|pdf)$`), 'Jalur media tidak valid.');
const optionalPath = (extension: string) => z.union([z.literal(''), mediaPathSchema.refine(value => value.endsWith(extension))]);
const video = z.string().max(1000).refine(value => value === '' || /^https:\/\/(www\.)?(youtube\.com\/watch\?v=[A-Za-z0-9_-]+([&][A-Za-z0-9_=&%-]+)?|youtu\.be\/[A-Za-z0-9_-]+|vimeo\.com\/[0-9]+)$/.test(value), 'Gunakan tautan YouTube atau Vimeo HTTPS.');
const date = z.string().refine(value => value === '' || /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value, 'Tanggal tidak valid.');
export const contentPayloadSchema = z.object({
  title: z.string().trim().min(1, 'Judul wajib diisi.').max(160), summary: z.string().max(1000), body: z.string().max(100000),
  date, time: z.string().regex(/^$|^([01]\d|2[0-3]):[0-5]\d$/), location: z.string().max(1000),
  coverPath: optionalPath('.webp'), filePath: optionalPath('.pdf'), videoUrl: video,
  position: z.string().max(1000), department: z.string().max(1000), programId: z.union([z.literal(''),idSchema]),
  photos: z.array(z.object({path: mediaPathSchema.refine(value => value.endsWith('.webp')),caption: z.string().max(500)}).strict()).max(100),
}).strict();
export const amountSchema = z.string().regex(/^\d+$/, 'Anggaran harus rupiah bulat nonnegatif.').transform(Number).pipe(z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER));
export const versionSchema = z.string().regex(/^[1-9]\d*$/).transform(Number).pipe(z.number().int().max(2147483647));
const contact = z.string().max(10000);
export const settingsSchema = z.object({
  name: z.string().trim().min(1).max(160), tagline: contact, description: contact, about: contact,
  village: contact, district: contact, regency: contact, period: contact,
  email: z.union([z.literal(''),z.string().email().max(320)]),
  whatsapp: z.string().regex(/^$|^[0-9+ ()-]{6,25}$/),
  instagram: z.string().regex(/^$|^https:\/\/(www\.)?instagram\.com\/[A-Za-z0-9_.]+\/?$/),
  tiktok: z.string().regex(/^$|^https:\/\/(www\.)?tiktok\.com\/@[A-Za-z0-9_.]+\/?$/).optional(),
  mapsUrl: z.string().max(1000).regex(/^$|^https:\/\/(www\.)?(google\.com\/maps|maps\.google\.com|maps\.app\.goo\.gl|goo\.gl\/maps)(\/|\?|$)/),
}).strict();
export const emailSchema = z.string().trim().email().max(320);
export const accountRequestSchema = z.object({
  display_name: z.string().trim().min(1, 'Nama wajib diisi.').max(120),
  email: z.string().trim().toLowerCase().email('Format email tidak valid.').max(320),
}).strict();
export const passwordSchema = z.string().min(12, 'Password minimal 12 karakter.').max(128);
export function field(form: FormData, key: string): string {
  const value = form.get(key);
  if (typeof value !== 'string') throw new Error(`Kolom ${key} wajib diisi.`);
  return value;
}
export function optionalId(form: FormData, key = 'id'): string | null {
  const value = form.get(key);
  return value === null || value === '' ? null : idSchema.parse(value);
}
export function jsonField(form: FormData, key: string): unknown {
  const value = field(form,key);
  if (value.length > 500000) throw new Error('Data terlalu besar.');
  try { return JSON.parse(value); } catch { throw new Error('Format JSON tidak valid.'); }
}
