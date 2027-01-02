import { Suspense } from "react";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { NavbarAuth } from "@/components/layout/navbar-auth";
import { NavbarGuestControls } from "@/components/layout/navbar-auth-menu";
import { ScrollProgress } from "@/components/shared/scroll-progress";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col">
      <ScrollProgress />
      <Navbar
        authSlot={
          <Suspense fallback={<NavbarGuestControls />}>
            <NavbarAuth />
          </Suspense>
        }
      />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
