import { AdminDashboardShell } from "@/components/admin/AdminDashboardShell";
import { RecentPage } from "./recent-page";

export default function AdminRecentPage() {
    return (
        <AdminDashboardShell
            explorerSection={<RecentPage />}
        />
    );
}
