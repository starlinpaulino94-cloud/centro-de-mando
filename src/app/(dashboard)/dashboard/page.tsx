import { Metadata } from "next";
import { DashboardLayout } from "../layout";
import { DashboardContent } from "./DashboardContent";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your Command Center dashboard",
};

export default async function DashboardPage() {
  return (
    <DashboardLayout>
      <DashboardContent />
    </DashboardLayout>
  );
}