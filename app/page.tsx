import { siteConfig } from "@/config/site";

// Foundation only. The homepage sections are built in Phase 2.
export default function HomePage() {
  return <main>{siteConfig.name}</main>;
}
