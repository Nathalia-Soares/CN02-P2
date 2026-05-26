import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { getServiceAccountEmail } from "@/lib/google-drive";
import { getStorageAccountInfo } from "@/lib/azure-blob";
import { config } from "@/lib/config";

function isGoogleConfigured(): boolean {
  if (process.env.GOOGLE_SERVICE_ACCOUNT_JSON) return true;
  const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (!credPath) return false;
  const resolved = path.isAbsolute(credPath)
    ? credPath
    : path.resolve(process.cwd(), credPath);
  return fs.existsSync(resolved);
}

export async function GET() {
  const googleConfigured = isGoogleConfigured();
  const azureConfigured = Boolean(config.azure.connectionString);

  return NextResponse.json({
    google: {
      configured: googleConfigured,
      folderId: config.googleDriveFolderId,
      serviceAccountEmail: googleConfigured ? getServiceAccountEmail() : null,
    },
    azure: {
      configured: azureConfigured,
      ...(azureConfigured
        ? getStorageAccountInfo()
        : { containerName: config.azure.containerName }),
    },
  });
}
