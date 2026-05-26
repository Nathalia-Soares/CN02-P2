import { NextRequest, NextResponse } from "next/server";
import { migrateFiles } from "@/lib/migration";
import type { DriveFile } from "@/lib/google-drive";

export async function POST(request: NextRequest) {
  try {
    let filesToMigrate: DriveFile[] | undefined;

    try {
      const body = await request.json();
      if (body?.files && Array.isArray(body.files) && body.files.length > 0) {
        filesToMigrate = body.files as DriveFile[];
      }
    } catch {
      // body vazio = migrar todos (compatibilidade)
    }

    const summary = await migrateFiles(undefined, filesToMigrate);
    return NextResponse.json({ success: true, ...summary });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro durante a migração";

    console.error("[Migration Error]", message);

    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}
