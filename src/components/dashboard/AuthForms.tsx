"use client";

import { useState, type FormEvent } from "react";
import { SiteLink as Link } from "@/components/site-link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, KeyRound, LockKeyhole } from "lucide-react";
import { signInAction, submitAccountRequestAction, updatePasswordAction, verifyActivationAction } from "@/app/actions";
import type { ActionResult } from "@/lib/types";
import { ActionFeedback, actionFailure } from "./ActionFeedback";

export function SignInForm({ configured, sessionExpired = false }: { configured: boolean; sessionExpired?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [result, setResult] = useState<ActionResult | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setResult(null);
    try { const response = await signInAction(new FormData(event.currentTarget)); setResult(response); if (response.ok) { router.push("/dashboard"); router.refresh(); } }
    catch (error) { setResult(actionFailure(error)); } finally { setBusy(false); }
  }
  return <><span className="auth-icon"><LockKeyhole size={24} /></span><h2>Selamat datang kembali.</h2><p className="dash-muted">Masuk untuk melanjutkan langkah baikmu.</p>{sessionExpired && <div className="dash-notice" role="status">Sesi berakhir karena tidak ada aktivitas. Silakan masuk lagi.</div>}{!configured && <div className="dash-notice"><strong>Koneksi belum disiapkan</strong><p>Masuk tersedia setelah penanggung jawab menghubungkan Supabase. Situs publik tetap dapat dijelajahi.</p></div>}<form className="dash-form" onSubmit={submit}><label>Email<input name="email" type="email" autoComplete="username" placeholder="nama@email.com" required disabled={!configured || busy} /></label><label>Kata sandi<div className="dash-password"><input name="password" type={show ? "text" : "password"} autoComplete="current-password" required disabled={!configured || busy} /><button type="button" aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} onClick={() => setShow(!show)}>{show ? <EyeOff size={19} /> : <Eye size={19} />}</button></div></label><ActionFeedback result={result} /><button className="dash-button" disabled={busy || !configured}>{busy ? "Sedang masuk…" : "Masuk ke ruang kerja"}<ArrowRight size={18} /></button></form><p className="auth-help">Belum punya akun? <Link href="/buat-akun">Ajukan pembuatan akun</Link>. Untuk pemulihan kata sandi, hubungi pemilik kelompok.</p></>;
}

export function AccountRequestForm({ configured }: { configured: boolean }) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ActionResult | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setResult(null);
    try { setResult(await submitAccountRequestAction(new FormData(event.currentTarget))); }
    catch (error) { setResult(actionFailure(error)); }
    finally { setBusy(false); }
  }
  return <><span className="auth-icon"><LockKeyhole size={24} /></span><h2>Ajukan akun baru.</h2><p className="dash-muted">Pemilik akan meninjau permintaanmu. Akses ruang anggota baru tersedia setelah disetujui dan tautan aktivasi digunakan.</p>{!configured && <div className="dash-notice"><strong>Pendaftaran belum disiapkan</strong><p>Pemilik perlu menghubungkan Supabase sebelum permintaan akun dapat dikirim.</p></div>}<form className="dash-form" onSubmit={submit}><label>Nama lengkap<input name="display_name" autoComplete="name" maxLength={120} required disabled={!configured || busy} /></label><label>Email<input name="email" type="email" autoComplete="email" maxLength={320} required disabled={!configured || busy} /></label><div className="auth-honeypot" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div><ActionFeedback result={result} /><button className="dash-button" disabled={!configured || busy}>{busy ? "Mengirim permintaan…" : "Kirim permintaan"}<ArrowRight size={18} /></button></form><p className="auth-help">Permintaan tidak langsung memberi akses. Jika disetujui, pemilik akan mengirim tautan aktivasi ke email yang kamu isi. Sudah punya akun? <Link href="/masuk">Masuk</Link>.</p></>;
}

export function ActivationForm({ tokenHash, type, configured }: { tokenHash: string; type: string; configured: boolean }) {
  const router = useRouter(); const [busy, setBusy] = useState(false); const [result, setResult] = useState<ActionResult | null>(null);
  const valid = /^[A-Za-z0-9_-]{20,512}$/.test(tokenHash) && (type === "invite" || type === "recovery");
  async function activate() { setBusy(true); setResult(null); try { const data = new FormData(); data.set("token_hash", tokenHash); data.set("type", type); const response = await verifyActivationAction(data); setResult(response); if (response.ok) { router.push("/atur-password"); router.refresh(); } } catch (error) { setResult(actionFailure(error)); } finally { setBusy(false); } }
  return <><span className="auth-icon"><KeyRound size={24} /></span><h2>{type === "recovery" ? "Pulihkan aksesmu." : "Selamat bergabung."}</h2><p className="dash-muted">Konfirmasi tautan pribadi ini untuk melanjutkan ke pengaturan kata sandi. Tautan baru digunakan setelah tombol ditekan.</p>{!valid && <p className="dash-feedback is-error" role="alert">Tautan tidak lengkap atau tidak valid. Minta tautan baru kepada pemilik.</p>}{!configured && <p className="dash-notice">Koneksi Supabase belum disiapkan. Aktivasi belum tersedia.</p>}<ActionFeedback result={result} /><button className="dash-button" disabled={!valid || !configured || busy} onClick={activate}>{busy ? "Memverifikasi…" : "Konfirmasi dan lanjutkan"}<ArrowRight size={18} /></button><p className="auth-help">Jangan bagikan tautan ini. Jika sudah kedaluwarsa atau pernah digunakan, pemilik dapat membuat tautan baru.</p></>;
}

export function PasswordForm({ configured }: { configured: boolean }) {
  const router = useRouter(); const [busy, setBusy] = useState(false); const [result, setResult] = useState<ActionResult | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setBusy(true); setResult(null); try { const response = await updatePasswordAction(new FormData(event.currentTarget)); setResult(response); if (response.ok) { router.push("/dashboard"); router.refresh(); } } catch (error) { setResult(actionFailure(error)); } finally { setBusy(false); } }
  return <><span className="auth-icon"><KeyRound size={24} /></span><h2>Atur kata sandi.</h2><p className="dash-muted">Gunakan kata sandi unik dengan sedikitnya 12 karakter. Sesi aktivasi atau pemulihan yang valid diperlukan.</p><form className="dash-form" onSubmit={submit}><label>Kata sandi baru<input type="password" name="password" minLength={12} maxLength={128} autoComplete="new-password" required disabled={busy || !configured} /></label><label>Ulangi kata sandi<input type="password" name="confirmation" minLength={12} maxLength={128} autoComplete="new-password" required disabled={busy || !configured} /></label>{!configured && <p className="dash-notice">Koneksi Supabase belum disiapkan.</p>}<ActionFeedback result={result} /><button className="dash-button" disabled={busy || !configured}>{busy ? "Menyimpan…" : "Simpan kata sandi"}<ArrowRight size={18} /></button></form></>;
}
