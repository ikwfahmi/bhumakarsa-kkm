export const CONTENT_KINDS = ["program", "activity", "article", "gallery", "document", "profile"] as const;
export type ContentKind = typeof CONTENT_KINDS[number];
export type Visibility = "internal" | "public";
export type ContentStatus = "draft" | "submitted" | "published" | "archived";
export type Photo = { path: string; caption: string };
export type ContentPayload = {
  title: string;
  summary: string;
  body: string;
  date: string;
  time: string;
  location: string;
  coverPath: string;
  filePath: string;
  videoUrl: string;
  position: string;
  department: string;
  programId: string;
  photos: Photo[];
};
export type ContentItem = {
  id: string; kind: ContentKind; author_id: string; payload: ContentPayload;
  status: ContentStatus; version: number; created_at: string; updated_at: string;
};
export type Publication = {
  id: string; kind: ContentKind; author_id: string; payload: ContentPayload;
  visibility: Visibility; published_at: string;
};
export type Member = { id: string; display_name: string; role: "owner" | "member"; active: boolean };
export type AccountRequest = { id: string; display_name: string; email: string; status: "pending" | "processing"; created_at: string };
export type Budget = { id: string; title: string; program_id: string | null; amount: number; note: string; visibility: Visibility };
export type SiteSettings = {
  name: string; tagline: string; description: string; about: string;
  village: string; district: string; regency: string; period: string;
  email: string; whatsapp: string; instagram: string; tiktok: string; mapsUrl: string;
};
export type DashboardData = { member: Member; contents: ContentItem[]; publications: Publication[]; budgets: Budget[]; members: Member[]; accountRequests: AccountRequest[]; settings: SiteSettings };
export type ActionResult = { ok: boolean; message: string; url?: string; id?: string };
export const EMPTY_PAYLOAD: ContentPayload = {
  title: "", summary: "", body: "", date: "", time: "", location: "", coverPath: "", filePath: "", videoUrl: "", position: "", department: "", programId: "", photos: []
};
export const DEFAULT_SETTINGS: SiteSettings = {
  name: "BHUMAKARSA", tagline: "Berakar pada bumi, bergerak untuk negeri.",
  description: "Langkah kecil, dampak berarti. Kami adalah KKM 10 UIN Malang, tumbuh bersama masyarakat melalui pengabdian dan kepedulian pada bumi.",
  about: "BHUMAKARSA melambangkan pengabdian yang berangkat dari kepedulian terhadap lingkungan dan masyarakat setempat. Kami percaya perubahan bermula dari kemauan untuk mendengar, belajar, dan bergerak bersama.",
  village: "Gubugklakah", district: "Poncokusumo", regency: "Kabupaten Malang", period: "", email: "kkmbhumakarsa@gmail.com", whatsapp: "",
  instagram: "https://www.instagram.com/kkm_bhumakarsa/", tiktok: "https://www.tiktok.com/@kkm.bhumakarsa", mapsUrl: ""
};
export const KIND_LABELS: Record<ContentKind, string> = { program: "Program kerja", activity: "Kegiatan", article: "Artikel", gallery: "Galeri", document: "Dokumen", profile: "Profil anggota" };
