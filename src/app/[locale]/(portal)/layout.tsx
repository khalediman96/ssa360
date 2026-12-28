import { PortalHeader } from "@/components/layout/PortalHeader";
import { PortalFooter } from "@/components/layout/PortalFooter";
import { AuditTrailDrawer } from "@/components/layout/AuditTrailDrawer";
import { CreateReportProvider } from "@/providers/CreateReportProvider";

export default function PortalShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CreateReportProvider>
      <PortalHeader />
      <main className="ssa-shell ssa-portal-main flex-1 py-8">
        <div className="ssa-inner">{children}</div>
      </main>
      <PortalFooter />
      <AuditTrailDrawer />
    </CreateReportProvider>
  );
}