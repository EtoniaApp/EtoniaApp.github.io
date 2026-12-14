import type { Metadata } from "next";
import { Consent } from "./Consent";

export const metadata: Metadata = {
  title: "Connect to Etonia",
  description: "Let an AI assistant open the pages you share from Etonia.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Consent />;
}
