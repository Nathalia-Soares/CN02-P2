import { NextRequest, NextResponse } from "next/server";
import { downloadDriveFileForPreview } from "@/lib/google-drive";
import { isPreviewableImage } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const fileId = request.nextUrl.searchParams.get("fileId");

  if (!fileId) {
    return NextResponse.json(
      { success: false, error: "Parâmetro fileId é obrigatório" },
      { status: 400 },
    );
  }

  try {
    const { buffer, mimeType, name } = await downloadDriveFileForPreview(fileId);

    if (!isPreviewableImage(name, mimeType)) {
      return NextResponse.json(
        { success: false, error: "Apenas imagens podem ser pré-visualizadas" },
        { status: 400 },
      );
    }

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": mimeType,
        "Cache-Control": "private, max-age=300",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao carregar preview";

    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}
