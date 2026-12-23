"use client";
import { useState, type CSSProperties } from "react";
import { SiteLink as Link } from "./site-link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { calendarDays, displayDate } from "@/lib/presentation";
import type { Publication } from "@/lib/types";
import { EmptyState } from "./content";
export function ActivityCalendar({ activities, initialMonth }: { activities: Publication[]; initialMonth: string }) {
  const [month, setMonth] = useState(initialMonth);
  const [year, number] = month.split("-").map(Number);
  const days = calendarDays(year, number - 1);
  const events = activities.filter(x => x.payload.date.startsWith(month)).sort((a, b) => `${a.payload.date}${a.payload.time}`.localeCompare(`${b.payload.date}${b.payload.time}`));
  const activityStyles = new Map([...activities].sort((first, second) => first.id.localeCompare(second.id)).map((activity, index) => [
    activity.id,
    { "--activity-hue": (index * 137.508) % 360 } as CSSProperties,
  ]));
  function shift(step: number) {
    const date = new Date(Date.UTC(year, number - 1 + step, 1));
    setMonth(`${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`);
  }
  return <><div className="calendar-card"><div className="calendar-toolbar"><div><span className="eyebrow">Jadwal kegiatan</span><h2 data-testid="calendar-month">{new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, number - 1, 1)))}</h2></div><div><button className="icon-button" aria-label="Bulan sebelumnya" onClick={() => shift(-1)}><ChevronLeft /></button><button className="icon-button" aria-label="Bulan berikutnya" onClick={() => shift(1)}><ChevronRight /></button></div></div><div className="calendar-grid" role="group" aria-label="Tanggal kegiatan">{["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map(x => <div className="weekday" key={x}>{x}</div>)}{days.map((day, i) => <div key={day || `empty-${i}`} className={`calendar-day ${!day ? "outside" : ""}`}><span>{day ? Number(day.slice(-2)) : ""}</span>{day && activities.filter(x => x.payload.date === day).map(event => <Link href={`/kegiatan/${event.id}`} className="calendar-event" style={activityStyles.get(event.id)} aria-label={event.payload.title} key={event.id}><span className="event-dot" aria-hidden="true" /><span className="event-title">{event.payload.title}</span></Link>)}</div>)}</div></div><div className="calendar-agenda"><h3>Agenda bulan ini{events.length > 0 && <span>{events.length}</span>}</h3>{!events.length ? <EmptyState compact title="Belum ada agenda yang dipublikasikan untuk bulan ini." description="Tanggal kegiatan akan muncul di kalender setelah disetujui." /> : events.map(event => <Link href={`/kegiatan/${event.id}`} className="agenda-row" style={activityStyles.get(event.id)} key={event.id}><span className="agenda-date">{Number(event.payload.date.slice(-2))}</span><div><h4>{event.payload.title}</h4><p>{displayDate(event.payload.date)}{event.payload.time ? ` · ${event.payload.time} WIB` : ""}{event.payload.location ? ` · ${event.payload.location}` : ""}</p></div><ChevronRight /></Link>)}</div></>;
}
