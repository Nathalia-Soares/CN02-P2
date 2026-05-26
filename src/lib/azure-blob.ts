import {
  BlobServiceClient,
  ContainerClient,
  PublicAccessType,
  StorageSharedKeyCredential,
} from "@azure/storage-blob";
import { assertAzureConfig, config } from "./config";

export interface BlobFile {
  name: string;
  size: number;
  lastModified: string;
  contentType?: string;
  url: string;
}

export interface ContainerPermissions {
  publicAccess: PublicAccessType | undefined;
  sasHasRead: boolean;
  sasHasWrite: boolean;
  sasHasList: boolean;
  containerName: string;
}

function normalizeContainerName(name: string): string {
  return name.toLowerCase().replace(/_/g, "-");
}

function getBlobServiceClient(): BlobServiceClient {
  assertAzureConfig();
  return BlobServiceClient.fromConnectionString(config.azure.connectionString);
}

function getContainerClient(): ContainerClient {
  const client = getBlobServiceClient();
  const containerName = normalizeContainerName(config.azure.containerName);
  return client.getContainerClient(containerName);
}

function parseSasPermissions(): {
  sasHasRead: boolean;
  sasHasWrite: boolean;
  sasHasList: boolean;
} {
  const match = config.azure.connectionString.match(/SharedAccessSignature=.*[?&]sp=([^;&]+)/i);
  const permissions = match?.[1] ?? "";

  return {
    sasHasRead: permissions.includes("r"),
    sasHasWrite: permissions.includes("w"),
    sasHasList: permissions.includes("l"),
  };
}

/** Acesso público: leitura e listagem para todos (blobs + container). */
const PUBLIC_ACCESS: PublicAccessType = "container";

export async function ensureContainerPermissions(): Promise<ContainerPermissions> {
  const container = getContainerClient();
  const sasPermissions = parseSasPermissions();

  if (!sasPermissions.sasHasRead || !sasPermissions.sasHasWrite) {
    throw new Error(
      "A Connection String/SAS precisa incluir permissões de leitura (r) e escrita (w).",
    );
  }

  const created = await container.createIfNotExists({ access: PUBLIC_ACCESS });

  let publicAccess: PublicAccessType | undefined = PUBLIC_ACCESS;

  if (!created.succeeded) {
    try {
      const properties = await container.getProperties();
      publicAccess = properties.blobPublicAccess ?? undefined;
    } catch {
      publicAccess = PUBLIC_ACCESS;
    }
  }

  return {
    publicAccess,
    ...sasPermissions,
    containerName: normalizeContainerName(config.azure.containerName),
  };
}

export async function ensureContainerExists(): Promise<void> {
  await ensureContainerPermissions();
}

export async function listBlobFiles(): Promise<BlobFile[]> {
  await ensureContainerExists();
  const container = getContainerClient();
  const files: BlobFile[] = [];

  for await (const blob of container.listBlobsFlat({ includeMetadata: true })) {
    files.push({
      name: blob.name,
      size: blob.properties.contentLength ?? 0,
      lastModified:
        blob.properties.lastModified?.toISOString() ?? new Date().toISOString(),
      contentType: blob.properties.contentType,
      url: container.getBlockBlobClient(blob.name).url,
    });
  }

  return files.sort((a, b) => a.name.localeCompare(b.name));
}

export async function uploadBlob(
  fileName: string,
  data: Buffer,
  contentType?: string,
): Promise<string> {
  await ensureContainerExists();
  const container = getContainerClient();
  const blockBlob = container.getBlockBlobClient(fileName);

  await blockBlob.uploadData(data, {
    blobHTTPHeaders: {
      blobContentType: contentType ?? "application/octet-stream",
    },
  });

  return blockBlob.url;
}

export async function downloadBlob(fileName: string): Promise<{
  buffer: Buffer;
  contentType: string;
}> {
  await ensureContainerExists();
  const container = getContainerClient();
  const blockBlob = container.getBlockBlobClient(fileName);
  const download = await blockBlob.download(0);

  if (!download.readableStreamBody) {
    throw new Error(`Não foi possível baixar o blob: ${fileName}`);
  }

  const chunks: Buffer[] = [];
  for await (const chunk of download.readableStreamBody) {
    chunks.push(Buffer.from(chunk));
  }

  return {
    buffer: Buffer.concat(chunks),
    contentType: download.contentType ?? "application/octet-stream",
  };
}

export function getStorageAccountInfo(): {
  accountName: string;
  containerName: string;
} {
  assertAzureConfig();
  const endpointMatch = config.azure.connectionString.match(
    /BlobEndpoint=https:\/\/([^.]+)\./i,
  );
  const accountMatch = config.azure.connectionString.match(/AccountName=([^;]+)/i);
  return {
    accountName: accountMatch?.[1] ?? endpointMatch?.[1] ?? "stodsm6p2",
    containerName: config.azure.containerName,
  };
}

export { StorageSharedKeyCredential, BlobServiceClient };
