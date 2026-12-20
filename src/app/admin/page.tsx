import type { Metadata } from "next";
import { AdminDashboard } from "@/demo/admin";
import "./admin.css";

export const metadata: Metadata = { title: "Panel admin demo" };

export default function AdminPage() {
  return <AdminDashboard />;
}
