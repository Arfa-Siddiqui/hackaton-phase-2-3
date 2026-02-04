import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard - Todo App",
  description: "Manage your tasks with the Todo App dashboard.",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
