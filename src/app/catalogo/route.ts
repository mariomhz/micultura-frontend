import { savedCatalogue } from "@/lib/savedCatalogue.server";

// Answer per request: prerendering would call the API during the build.
export const dynamic = "force-dynamic";
// force-dynamic alone would also switch off the data cache for fetch.
export const fetchCache = "default-cache";

/** Saved copy of the catalogue, used by the browser while the API is down. */
export async function GET() {
  try {
    const events = await savedCatalogue();
    if (events.length > 0) return Response.json(events);
  } catch {
    // No saved copy yet and the API is not answering.
  }
  return Response.json({ error: "Catálogo no disponible" }, { status: 503 });
}
