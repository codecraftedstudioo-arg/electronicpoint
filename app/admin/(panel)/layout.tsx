import { AdminSidebar } from "@/components/admin/AdminSidebar";

export default function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-ep-bg text-ep-text">
      <AdminSidebar />
      <main className="flex-1 overflow-auto p-6 lg:p-10">{children}</main>
    </div>
  );
}
