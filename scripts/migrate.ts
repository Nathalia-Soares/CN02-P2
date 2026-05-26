import { loadEnvLocal } from "../src/lib/load-env";
loadEnvLocal();

import { config } from "@/lib/config";
import { listDriveFiles } from "@/lib/google-drive";
import { listBlobFiles } from "@/lib/azure-blob";
import { migrateFiles } from "@/lib/migration";

async function main() {
  console.log("╔══════════════════════════════════════════════════════════╗");
  console.log("║   CN02 - Migração Google Drive → Azure Blob Storage      ║");
  console.log("╚══════════════════════════════════════════════════════════╝\n");

  try {
    console.log("--- Listando origem (Google Drive) ---");
    const driveFiles = await listDriveFiles(config.googleDriveFolderId);
    driveFiles.forEach((f, i) => {
      console.log(`  ${i + 1}. ${f.name} (${f.size} bytes)`);
    });
    console.log(`Total na origem: ${driveFiles.length}\n`);

    console.log("--- Listando destino (Azure Blob Storage) ---");
    const blobFiles = await listBlobFiles();
    blobFiles.forEach((f, i) => {
      console.log(`  ${i + 1}. ${f.name} (${f.size} bytes)`);
    });
    console.log(`Total no destino: ${blobFiles.length}\n`);

    await migrateFiles();
  } catch (error) {
    console.error(
      "\nErro fatal:",
      error instanceof Error ? error.message : error,
    );
    process.exit(1);
  }
}

main();
