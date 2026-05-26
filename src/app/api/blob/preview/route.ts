import { NextRequest, NextResponse } from "next/server";
import { downloadBlob } from "@/lib/azure-blob";
import { isPreviewableImage } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const name = request.nextUrl.searchParams.get("name");

  if (!name) {
    return NextResponse.json(
      { success: false, error: "Parâmetro name é obrigatório" },
      { status: 400 },
    );
  }

  try {
    const { buffer, contentType } = await downloadBlob(name);

    if (!isPreviewableImage(name, contentType)) {
      return NextResponse.json(
        { success: false, error: "Apenas imagens podem ser pré-visualizadas" },
        { status: 400 },
      );
    }

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": contentType,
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
