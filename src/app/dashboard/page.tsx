import { getDashboardData } from "@/lib/data";
import { Workspace } from "@/components/dashboard/Workspace";
export default async function DashboardPage() { const data = await getDashboardData(); return data ? <Workspace data={data} /> : null; }
