import fs from "fs";
import path from "path";
import { google, drive_v3 } from "googleapis";
import { assertGoogleConfig } from "./config";

export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  modifiedTime: string;
  webViewLink?: string;
}

function getServiceAccountCredentials(): object {
  if (process.env.GOOGLE_SERVICE_ACCOUNT_JSON) {
    return JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
  }

  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    const credPath = path.isAbsolute(process.env.GOOGLE_APPLICATION_CREDENTIALS)
      ? process.env.GOOGLE_APPLICATION_CREDENTIALS
      : path.resolve(process.cwd(), process.env.GOOGLE_APPLICATION_CREDENTIALS);

    if (!fs.existsSync(credPath)) {
      throw new Error(
        `Arquivo de credenciais não encontrado: ${credPath}. Salve o JSON baixado como credentials/service-account.json`,
      );
    }

    const content = fs.readFileSync(credPath, "utf-8");
    return JSON.parse(content);
  }

  throw new Error(
    "GOOGLE_SERVICE_ACCOUNT_JSON ou GOOGLE_APPLICATION_CREDENTIALS não definido.",
  );
}

export function getDriveClient(): drive_v3.Drive {
  assertGoogleConfig();

  const auth = new google.auth.GoogleAuth({
    credentials: getServiceAccountCredentials(),
    scopes: ["https://www.googleapis.com/auth/drive.readonly"],
  });

  return google.drive({ version: "v3", auth });
}

export async function listDriveFiles(folderId: string): Promise<DriveFile[]> {
  const drive = getDriveClient();
  const files: DriveFile[] = [];
  let pageToken: string | undefined;

  do {
    const response = await drive.files.list({
      q: `'${folderId}' in parents and trashed = false`,
      fields:
        "nextPageToken, files(id, name, mimeType, size, modifiedTime, webViewLink)",
      pageSize: 100,
      pageToken,
      supportsAllDrives: true,
      includeItemsFromAllDrives: true,
    });

    for (const file of response.data.files ?? []) {
      if (file.mimeType === "application/vnd.google-apps.folder") continue;

      files.push({
        id: file.id!,
        name: file.name!,
        mimeType: file.mimeType ?? "application/octet-stream",
        size: Number(file.size ?? 0),
        modifiedTime: file.modifiedTime ?? new Date().toISOString(),
        webViewLink: file.webViewLink ?? undefined,
      });
    }

    pageToken = response.data.nextPageToken ?? undefined;
  } while (pageToken);

  return files.sort((a, b) => a.name.localeCompare(b.name));
}

export async function downloadDriveFile(fileId: string): Promise<Buffer> {
  const drive = getDriveClient();
  const response = await drive.files.get(
    { fileId, alt: "media", supportsAllDrives: true },
    { responseType: "arraybuffer" },
  );

  return Buffer.from(response.data as ArrayBuffer);
}

export async function getDriveFileMetadata(fileId: string): Promise<{
  name: string;
  mimeType: string;
}> {
  const drive = getDriveClient();
  const response = await drive.files.get({
    fileId,
    fields: "name, mimeType",
    supportsAllDrives: true,
  });

  return {
    name: response.data.name ?? "arquivo",
    mimeType: response.data.mimeType ?? "application/octet-stream",
  };
}

export async function downloadDriveFileForPreview(fileId: string): Promise<{
  buffer: Buffer;
  mimeType: string;
  name: string;
}> {
  const meta = await getDriveFileMetadata(fileId);
  const buffer = await downloadDriveFile(fileId);
  return { buffer, mimeType: meta.mimeType, name: meta.name };
}

export function getServiceAccountEmail(): string | null {
  try {
    const creds = getServiceAccountCredentials() as { client_email?: string };
    return creds.client_email ?? null;
  } catch {
    return null;
  }
}
