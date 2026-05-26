import fs from "fs";
import path from "path";

export const config = {
  get googleDriveFolderId(): string {
    return process.env.GOOGLE_DRIVE_FOLDER_ID ?? "1W7oSporu8PpOYG0T6hdPhb8ijFSu-vmg";
  },
  get azure() {
    return {
      connectionString:
        process.env.AZURE_STORAGE_CONNECTION_STRING?.trim() ?? "",
      containerName:
        process.env.AZURE_BLOB_CONTAINER?.trim() ?? "Aluno_Nathalia_Soares",
    };
  },
};

export function assertAzureConfig(): void {
  if (!config.azure.connectionString) {
    throw new Error(
      "AZURE_STORAGE_CONNECTION_STRING não configurada. Verifique o arquivo .env.local na raiz do projeto.",
    );
  }
}

export function assertGoogleConfig(): void {
  const hasJson = Boolean(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
  const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  const resolvedPath = credPath
    ? path.isAbsolute(credPath)
      ? credPath
      : path.resolve(process.cwd(), credPath)
    : null;
  const hasPath = Boolean(resolvedPath && fs.existsSync(resolvedPath));

  if (!hasJson && !hasPath) {
    throw new Error(
      "Credenciais do Google não encontradas. Salve o JSON em credentials/service-account.json (não use apenas o arquivo .example).",
    );
  }
}
