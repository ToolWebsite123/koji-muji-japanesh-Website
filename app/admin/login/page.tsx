import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdminPage } from "@/lib/admin";
import AdminLogin from "../AdminLogin";

// The one exception to the plain-404 rule: the owner's password box.
// Not linked anywhere, never indexed.
export const metadata: Metadata = { title: "管理画面｜恋ことみくじ", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  if (await isAdminPage()) redirect("/admin");
  return <AdminLogin />;
}
