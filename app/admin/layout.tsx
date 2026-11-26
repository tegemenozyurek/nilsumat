import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Yönetim Paneli • Nilsu Mat",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
