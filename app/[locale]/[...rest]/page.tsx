// Any unknown path under /th or /en → the localized 404 page.
import { notFound } from "next/navigation";

export default function CatchAll() {
  notFound();
}
