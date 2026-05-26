import { NextResponse } from "next/server";
import { listBlobFiles, getStorageAccountInfo } from "@/lib/azure-blob";

export async function GET() {
  try {
    const files = await listBlobFiles();
    const storageInfo = getStorageAccountInfo();

    return NextResponse.json({
      success: true,
      ...storageInfo,
      count: files.length,
      files,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Erro ao listar arquivos do Blob Storage";

    console.error("[Blob List Error]", message);

    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}
