import type { Metadata } from "next";
import { SocialConnections } from "@/components/social-connections";

export const metadata: Metadata = { title: "Social connections" };

export default function ConnectionsPage() {
  return <SocialConnections />;
}
