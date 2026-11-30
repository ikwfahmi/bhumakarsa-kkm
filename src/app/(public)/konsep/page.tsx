import { getPublicBudgets, getPublicContent } from "@/lib/data";
import { PageIntro, SectionHeading, EmptyState } from "@/components/content";
import { ActivityCalendar } from "@/components/calendar";
import { rupiah } from "@/lib/presentation";
export const metadata = { title: "Konsep & kalender" };
export default async function Page() {
  const [activities, budgets] = await Promise.all([getPublicContent("activity"), getPublicBudgets()]);
  const now = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit" }).format(new Date());
  return <><PageIntro eyebrow="Jadwal kegiatan" title="Kalender dan anggaran." description="Jadwal kegiatan dan alokasi anggaran tampil di sini setelah disepakati serta disetujui." /><section className="container page-content"><ActivityCalendar activities={activities} initialMonth={now} /><div className="budget-section"><SectionHeading eyebrow="Anggaran kegiatan" title="Alokasi yang dipublikasikan." />{budgets.length ? <><div className="budget-total"><span>Total alokasi yang dipublikasikan</span><strong>{rupiah(budgets.reduce((sum, budget) => sum + budget.amount, 0))}</strong></div><div className="budget-list">{budgets.map(budget => <div key={budget.id} className="budget-row"><div><h3>{budget.title}</h3>{budget.note && <p>{budget.note}</p>}</div><strong>{rupiah(budget.amount)}</strong></div>)}</div></> : <EmptyState title="Belum ada anggaran yang dipublikasikan." description="Anggaran internal tidak ditampilkan. Rincian untuk publik muncul setelah disetujui pemilik." />}</div></section></>;
}
