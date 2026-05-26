import { uploadBlob } from "./azure-blob";
import { config } from "./config";
import {
  downloadDriveFile,
  listDriveFiles,
  type DriveFile,
} from "./google-drive";

export interface TransferResult {
  fileName: string;
  status: "success" | "error";
  message: string;
  blobUrl?: string;
  size?: number;
}

export interface MigrationSummary {
  total: number;
  successCount: number;
  failed: number;
  results: TransferResult[];
}

function logTransfer(result: TransferResult): void {
  const icon = result.status === "success" ? "✓" : "✗";
  const sizeInfo = result.size ? ` (${formatBytes(result.size)})` : "";
  console.log(
    `[${icon}] ${result.fileName}${sizeInfo} — ${result.message}`,
  );
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export async function migrateFiles(
  onProgress?: (result: TransferResult) => void,
  selectedFiles?: DriveFile[],
): Promise<MigrationSummary> {
  console.log("\n=== Iniciando migração Google Drive → Azure Blob Storage ===");
  console.log(`Origem: pasta ${config.googleDriveFolderId}`);
  console.log(`Destino: container ${config.azure.containerName}\n`);

  const driveFiles =
    selectedFiles ?? (await listDriveFiles(config.googleDriveFolderId));

  if (driveFiles.length === 0) {
    throw new Error("Nenhum arquivo selecionado para migração.");
  }

  console.log(`Arquivos a migrar: ${driveFiles.length}\n`);

  const results: TransferResult[] = [];

  for (const file of driveFiles) {
    try {
      console.log(`Transferindo: ${file.name}...`);
      const buffer = await downloadDriveFile(file.id);
      const blobUrl = await uploadBlob(file.name, buffer, file.mimeType);

      const result: TransferResult = {
        fileName: file.name,
        status: "success",
        message: "Transferência concluída com sucesso",
        blobUrl,
        size: buffer.length,
      };

      logTransfer(result);
      results.push(result);
      onProgress?.(result);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Erro desconhecido";

      const result: TransferResult = {
        fileName: file.name,
        status: "error",
        message,
      };

      logTransfer(result);
      results.push(result);
      onProgress?.(result);
    }
  }

  const summary: MigrationSummary = {
    total: results.length,
    successCount: results.filter((r) => r.status === "success").length,
    failed: results.filter((r) => r.status === "error").length,
    results,
  };

  console.log("\n=== Resumo da migração ===");
  console.log(`Total: ${summary.total}`);
  console.log(`Sucesso: ${summary.successCount}`);
  console.log(`Erros: ${summary.failed}`);
  console.log("==========================\n");

  return summary;
}

export { formatBytes };
