import { notFound } from "next/navigation";

// The admin portal stays unreachable until real authentication exists.
export default function AdminPage() {
  notFound();
}
