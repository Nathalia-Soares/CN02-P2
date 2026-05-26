import { NextResponse } from "next/server";
import { listDriveFiles, getServiceAccountEmail } from "@/lib/google-drive";
import { config } from "@/lib/config";

export async function GET() {
  try {
    const files = await listDriveFiles(config.googleDriveFolderId);
    const serviceAccountEmail = getServiceAccountEmail();

    return NextResponse.json({
      success: true,
      folderId: config.googleDriveFolderId,
      serviceAccountEmail,
      count: files.length,
      files,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao listar arquivos do Drive";

    console.error("[Drive List Error]", message);

    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}
