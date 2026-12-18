import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { IMAGE_BUCKET, STORED_IMAGE_PATH_RE } from "@/lib/storage/policy";
import { getR2Bucket } from "@/lib/storage/r2-storage";

// Lecture image protégée : session + propriété de l'asset, puis URL signée courte.
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const path = params.get("path") ?? "";
  const download = params.get("download") === "1"; // téléchargement : l'URL signée force « attachment »
  if (!STORED_IMAGE_PATH_RE.test(path)) return new NextResponse("Not found", { status: 404 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });

  const db = createAdminClient();
  const { data: asset, error } = await db
    .from("stored_assets")
    .select("id,user_id,storage_provider,path,mime_type")
    .eq("user_id", user.id)
    .in("storage_provider", ["supabase-storage", "r2"])
    .eq("path", path)
    .maybeSingle();

  if (error || !asset || !String(asset.mime_type).startsWith("image/")) {
    return new NextResponse("Not found", { status: 404 });
  }

  if (asset.storage_provider === "r2") {
    try {
      const object = await getR2Bucket().get(path);
      if (!object) return new NextResponse("Not found", { status: 404 });
      return new Response(object.body, { headers: {
        "Content-Type": asset.mime_type,
        "Content-Disposition": download ? "attachment" : "inline",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      } });
    } catch {
      return new NextResponse("Unavailable", { status: 503 });
    }
  }

  const { data, error: signError } = await db.storage.from(IMAGE_BUCKET).createSignedUrl(path, 300, download ? { download: true } : undefined);
  if (signError || !data?.signedUrl) return new NextResponse("Unavailable", { status: 503 });
  return NextResponse.redirect(data.signedUrl, 302);
}
