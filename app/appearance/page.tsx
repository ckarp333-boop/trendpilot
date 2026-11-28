import type { Metadata } from "next";
import { AppearanceSettings } from "@/components/appearance-settings";

export const metadata: Metadata = { title: "Customize appearance" };

export default function AppearancePage() {
  return <AppearanceSettings />;
}
