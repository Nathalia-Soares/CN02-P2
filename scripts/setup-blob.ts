import { loadEnvLocal } from "../src/lib/load-env";
loadEnvLocal();

import { ensureContainerPermissions } from "../src/lib/azure-blob";

async function main() {
  console.log("=== Configurando permissões do Blob Storage ===\n");

  try {
    const permissions = await ensureContainerPermissions();

    console.log("Container:", permissions.containerName);
    console.log("Acesso público:", permissions.publicAccess ?? "private");
    console.log("SAS — leitura (r):", permissions.sasHasRead ? "✓" : "✗");
    console.log("SAS — escrita (w):", permissions.sasHasWrite ? "✓" : "✗");
    console.log("SAS — listagem (l):", permissions.sasHasList ? "✓" : "✗");
    console.log("\nPermissões configuradas com sucesso.");
  } catch (error) {
    console.error(
      "Erro:",
      error instanceof Error ? error.message : error,
    );
    process.exit(1);
  }
}

main();
