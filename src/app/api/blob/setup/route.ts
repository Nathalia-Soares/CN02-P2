import { NextResponse } from "next/server";
import { ensureContainerPermissions } from "@/lib/azure-blob";

export async function POST() {
  try {
    const permissions = await ensureContainerPermissions();

    console.log("[Blob Setup] Permissões configuradas:", permissions);

    return NextResponse.json({
      success: true,
      message:
        "Container configurado com leitura pública para todos e escrita via SAS.",
      permissions,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Erro ao configurar permissões do container";

    console.error("[Blob Setup Error]", message);

    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}

export async function GET() {
  try {
    const permissions = await ensureContainerPermissions();
    return NextResponse.json({ success: true, permissions });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao verificar permissões";

    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}
