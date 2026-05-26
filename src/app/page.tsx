"use client";

import { useCallback, useEffect, useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { StatsBar } from "@/components/StatsBar";
import {
  SourcePanel,
  DestinationPanel,
  PipelineConnector,
  DriveFileItem,
} from "@/components/FilePanels";
import { TransferLog, TransferLogEntry } from "@/components/MigrationControls";
import {
  ImagePreviewModal,
  type PreviewTarget,
} from "@/components/ImagePreviewModal";
import { Info, ExternalLink } from "lucide-react";

interface BlobFileItem {
  name: string;
  size: number;
  lastModified: string;
  contentType?: string;
}

interface AppStatus {
  google: { configured: boolean; folderId: string; serviceAccountEmail: string | null };
  azure: { configured: boolean; accountName?: string; containerName: string };
}

export default function Home() {
  const [status, setStatus] = useState<AppStatus | null>(null);
  const [driveFiles, setDriveFiles] = useState<DriveFileItem[]>([]);
  const [blobFiles, setBlobFiles] = useState<BlobFileItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [driveLoading, setDriveLoading] = useState(false);
  const [blobLoading, setBlobLoading] = useState(false);
  const [driveError, setDriveError] = useState<string | null>(null);
  const [blobError, setBlobError] = useState<string | null>(null);
  const [migrating, setMigrating] = useState(false);
  const [logs, setLogs] = useState<TransferLogEntry[]>([]);
  const [preview, setPreview] = useState<PreviewTarget | null>(null);
  const [summary, setSummary] = useState<{
    total: number;
    success: number;
    failed: number;
  } | null>(null);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/status");
      const data = await res.json();
      setStatus(data);
    } catch {
      setStatus(null);
    }
  }, []);

  const fetchDriveFiles = useCallback(async () => {
    setDriveLoading(true);
    setDriveError(null);
    try {
      const res = await fetch("/api/drive/list");
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setDriveFiles(data.files);
      setSelectedIds(new Set(data.files.map((f: DriveFileItem) => f.id)));
    } catch (err) {
      setDriveError(err instanceof Error ? err.message : "Erro desconhecido");
      setDriveFiles([]);
      setSelectedIds(new Set());
    } finally {
      setDriveLoading(false);
    }
  }, []);

  const fetchBlobFiles = useCallback(async () => {
    setBlobLoading(true);
    setBlobError(null);
    try {
      const res = await fetch("/api/blob/list");
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setBlobFiles(data.files);
    } catch (err) {
      setBlobError(err instanceof Error ? err.message : "Erro desconhecido");
      setBlobFiles([]);
    } finally {
      setBlobLoading(false);
    }
  }, []);

  const toggleFile = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleAll = useCallback(() => {
    setSelectedIds((prev) => {
      if (prev.size === driveFiles.length) return new Set();
      return new Set(driveFiles.map((f) => f.id));
    });
  }, [driveFiles]);

  const handleMigrate = useCallback(async () => {
    const selected = driveFiles.filter((f) => selectedIds.has(f.id));

    if (selected.length === 0) {
      setLogs([
        {
          fileName: "—",
          status: "error",
          message: "Selecione pelo menos um arquivo para migrar.",
          timestamp: new Date().toISOString(),
        },
      ]);
      return;
    }

    setMigrating(true);
    setLogs([]);
    setSummary(null);

    try {
      const res = await fetch("/api/migrate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ files: selected }),
      });
      const data = await res.json();

      if (!data.success) throw new Error(data.error);

      const newLogs: TransferLogEntry[] = data.results.map(
        (r: { fileName: string; status: "success" | "error"; message: string; size?: number }) => ({
          fileName: r.fileName,
          status: r.status,
          message: r.message,
          size: r.size,
          timestamp: new Date().toISOString(),
        }),
      );

      setLogs(newLogs);
      setSummary({
        total: data.total,
        success: data.successCount,
        failed: data.failed,
      });
      await fetchBlobFiles();
    } catch (err) {
      setLogs([
        {
          fileName: "—",
          status: "error",
          message: err instanceof Error ? err.message : "Erro na migração",
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setMigrating(false);
    }
  }, [driveFiles, selectedIds, fetchBlobFiles]);

  useEffect(() => {
    fetchStatus();
    fetchDriveFiles();
    fetchBlobFiles();
  }, [fetchStatus, fetchDriveFiles, fetchBlobFiles]);

  const googleConfigured = status?.google.configured ?? false;
  const azureConfigured = status?.azure.configured ?? false;
  const systemReady = googleConfigured && azureConfigured;

  return (
    <div className="bg-grid min-h-screen">
      <Sidebar
        googleConfigured={googleConfigured}
        azureConfigured={azureConfigured}
        selectedCount={selectedIds.size}
        onMigrate={handleMigrate}
        migrating={migrating}
        migrateDisabled={!systemReady || selectedIds.size === 0}
      />

      <div className="lg:pl-72">
        <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:py-8">
          <div className="lg:hidden">
            <p className="text-sm text-slate-500">
              Google Drive → Azure Blob Storage
            </p>
          </div>

          <StatsBar
            driveCount={driveFiles.length}
            blobCount={blobFiles.length}
            systemReady={systemReady}
          />

          {!googleConfigured && (
            <SetupBanner serviceAccountEmail={status?.google.serviceAccountEmail} />
          )}

          <section>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-500">
              Repositórios
            </h2>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch">
              <SourcePanel
                files={driveFiles}
                loading={driveLoading}
                error={driveError}
                count={driveFiles.length}
                folderId={status?.google.folderId ?? "—"}
                selectedIds={selectedIds}
                onRefresh={fetchDriveFiles}
                onToggleFile={toggleFile}
                onToggleAll={toggleAll}
                onPreview={setPreview}
                onMigrate={handleMigrate}
                migrating={migrating}
                migrateDisabled={!systemReady || selectedIds.size === 0}
              />
              <PipelineConnector />
              <DestinationPanel
                files={blobFiles}
                loading={blobLoading}
                error={blobError}
                count={blobFiles.length}
                containerName={status?.azure.containerName ?? "—"}
                accountName={status?.azure.accountName ?? "—"}
                onRefresh={fetchBlobFiles}
                onPreview={setPreview}
              />
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-500">
              Atividade
            </h2>
            <TransferLog logs={logs} summary={summary} />
          </section>
        </main>

        <footer className="border-t border-purple-500/10 px-4 py-5 text-center text-xs text-slate-600 lg:pl-0">
          <p>CN02 — P2 · Migração Google Drive → Azure Blob Storage · Fatec Cotia</p>
          <p className="mt-1">Projeto desenvolvido por Nathalia Soares · 2026</p>
        </footer>
      </div>

      <ImagePreviewModal target={preview} onClose={() => setPreview(null)} />
    </div>
  );
}

function SetupBanner({
  serviceAccountEmail,
}: {
  serviceAccountEmail?: string | null;
}) {
  return (
    <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-5">
      <div className="flex items-start gap-3">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
        <div className="space-y-2 text-sm text-amber-200/90">
          <p className="font-semibold text-amber-300">
            Configuração do Google Drive necessária
          </p>
          <ol className="list-inside list-decimal space-y-1 text-amber-200/70">
            <li>
              Crie uma Service Account no{" "}
              <a
                href="https://console.cloud.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-amber-400 underline hover:text-amber-300"
              >
                Google Cloud Console
                <ExternalLink className="h-3 w-3" />
              </a>
            </li>
            <li>Ative a Google Drive API no projeto</li>
            <li>
              Salve o JSON baixado como{" "}
              <code className="rounded bg-black/30 px-1.5 py-0.5 text-xs">
                credentials/service-account.json
              </code>
            </li>
            <li>
              Compartilhe a{" "}
              <a
                href="https://drive.google.com/drive/folders/1W7oSporu8PpOYG0T6hdPhb8ijFSu-vmg"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-amber-400 underline hover:text-amber-300"
              >
                pasta do Drive
                <ExternalLink className="h-3 w-3" />
              </a>{" "}
              com a Service Account (Leitor)
            </li>
          </ol>
          {serviceAccountEmail && (
            <p className="text-xs text-amber-400/80">
              Compartilhe a pasta com:{" "}
              <code className="font-semibold">{serviceAccountEmail}</code>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
