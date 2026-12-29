import Link from "next/link";
import { BRAND_NAME } from "@/lib/constants";
import { BrandMark } from "@/components/shared/brand-mark";
import { GoldSparkles } from "@/components/shared/gold-sparkles";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#070606] px-4 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(255,77,28,0.2),transparent_65%),radial-gradient(ellipse_50%_40%_at_50%_100%,rgba(245,197,66,0.1),transparent_65%)]"
      />
      <GoldSparkles density={26} className="opacity-70" />

      <div className="relative flex w-full max-w-md flex-col items-center">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2.5 text-base font-semibold tracking-tight text-[#FAF6F0]"
        >
          <BrandMark />
          <span>{BRAND_NAME} Cloud</span>
        </Link>
        <div className="w-full">{children}</div>
      </div>
    </main>
  );
}
