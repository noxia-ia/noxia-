import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getGladysMediaBucket } from "@/lib/storage/r2-storage";
import { IMAGE_BUCKET, STORED_IMAGE_PATH_RE } from "@/lib/storage/policy";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const path = params.get("path") ?? "";
  const download = params.get("download") === "1";
  if (!STORED_IMAGE_PATH_RE.test(path)) return new NextResponse("Not found", { status: 404 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });

  const db = createAdminClient();
  const { data: asset, error } = await db.from("stored_assets")
    .select("id,user_id,storage_provider,path,mime_type")
    .eq("user_id", user.id).eq("path", path).maybeSingle();
  if (error || !asset || !String(asset.mime_type).startsWith("image/")) return new NextResponse("Not found", { status: 404 });

  if (asset.storage_provider === "r2") {
    const object = await getGladysMediaBucket().get(path);
    if (!object) return new NextResponse("Not found", { status: 404 });
    const headers = new Headers({
      "Content-Type": asset.mime_type,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": download ? "attachment" : "inline",
    });
    if (object.httpEtag) headers.set("ETag", object.httpEtag);
    return new Response(object.body, { headers });
  }

  if (asset.storage_provider !== "supabase-storage") return new NextResponse("Not found", { status: 404 });
  const { data, error: signError } = await db.storage.from(IMAGE_BUCKET).createSignedUrl(path, 300, download ? { download: true } : undefined);
  if (signError || !data?.signedUrl) return new NextResponse("Unavailable", { status: 503 });
  return NextResponse.redirect(data.signedUrl, 302);
}
