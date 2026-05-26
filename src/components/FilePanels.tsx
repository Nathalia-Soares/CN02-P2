"use client";

import {
  FileText,
  RefreshCw,
  HardDrive,
  AlertCircle,
  ArrowRight,
  Eye,
  CheckSquare,
  Square,
  ArrowRightLeft,
} from "lucide-react";
import { formatBytes, formatDate, isPreviewableImage } from "@/lib/utils";
import type { PreviewTarget } from "@/components/ImagePreviewModal";

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  modifiedTime: string;
}

interface SourcePanelProps {
  files: DriveFileItem[];
  loading: boolean;
  error: string | null;
  count: number;
  folderId: string;
  selectedIds: Set<string>;
  onRefresh: () => void;
  onToggleFile: (id: string) => void;
  onToggleAll: () => void;
  onPreview: (target: PreviewTarget) => void;
  onMigrate: () => void;
  migrating: boolean;
  migrateDisabled: boolean;
}

export function SourcePanel({
  files,
  loading,
  error,
  count,
  folderId,
  selectedIds,
  onRefresh,
  onToggleFile,
  onToggleAll,
  onPreview,
  onMigrate,
  migrating,
  migrateDisabled,
}: SourcePanelProps) {
  const allSelected = files.length > 0 && selectedIds.size === files.length;

  return (
    <PanelShell
      title="Origem"
      subtitle="Google Drive"
      icon={<HardDrive className="h-5 w-5" style={{ color: "#c4b5fd" }} />}
      count={count}
      selectedCount={selectedIds.size}
      loading={loading}
      onRefresh={onRefresh}
      accentClass="panel-accent-purple"
      onMigrate={onMigrate}
      migrating={migrating}
      migrateDisabled={migrateDisabled}
      headerExtra={
        files.length > 0 ? (
          <button
            type="button"
            onClick={onToggleAll}
            className="text-xs font-medium text-[#c4b5fd] hover:text-white"
          >
            {allSelected ? "Desmarcar todos" : "Selecionar todos"}
          </button>
        ) : null
      }
    >
      <p className="mb-3 truncate rounded-md bg-black/25 px-2 py-1.5 text-xs text-slate-500">
        {folderId}
      </p>
      {error && <ErrorBanner message={error} />}
      {!error && !loading && files.length === 0 && (
        <EmptyState message="Nenhum arquivo na origem." />
      )}
      {!error && files.length > 0 && (
        <SelectableFileList
          files={files}
          selectedIds={selectedIds}
          onToggle={onToggleFile}
          onPreview={(file) =>
            onPreview({
              source: "drive",
              fileId: file.id,
              fileName: file.name,
              mimeType: file.mimeType,
            })
          }
          sizeColor="text-[#c4b5fd]"
        />
      )}
    </PanelShell>
  );
}

interface DestinationPanelProps {
  files: { name: string; size: number; lastModified: string; contentType?: string }[];
  loading: boolean;
  error: string | null;
  count: number;
  containerName: string;
  accountName: string;
  onRefresh: () => void;
  onPreview: (target: PreviewTarget) => void;
}

export function DestinationPanel({
  files,
  loading,
  error,
  count,
  containerName,
  accountName,
  onRefresh,
  onPreview,
}: DestinationPanelProps) {
  return (
    <PanelShell
      title="Destino"
      subtitle="Azure Blob Storage"
      icon={<FileText className="h-5 w-5 text-blue-400" />}
      count={count}
      loading={loading}
      onRefresh={onRefresh}
      accentClass="panel-accent-blue"
    >
      <div className="mb-3 space-y-1 rounded-md bg-black/25 px-2 py-1.5 text-xs text-slate-500">
        <p>
          Conta: <span className="text-slate-400">{accountName}</span>
        </p>
        <p>
          Container: <span className="text-slate-400">{containerName}</span>
        </p>
      </div>
      {error && <ErrorBanner message={error} />}
      {!error && !loading && files.length === 0 && (
        <EmptyState message="Nenhum arquivo no destino." />
      )}
      {!error && files.length > 0 && (
        <ReadOnlyFileList
          files={files}
          onPreview={(file) =>
            onPreview({
              source: "blob",
              fileName: file.name,
              mimeType: file.contentType,
            })
          }
          sizeColor="text-blue-300"
        />
      )}
    </PanelShell>
  );
}

export function PipelineConnector() {
  return (
    <div className="pipeline-arrow hidden shrink-0 lg:flex lg:w-14 lg:flex-col lg:items-center lg:justify-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#733f97]/40 bg-[#733f97]/10">
        <ArrowRight className="h-5 w-5" />
      </div>
    </div>
  );
}

function PanelShell({
  title,
  subtitle,
  icon,
  count,
  selectedCount,
  loading,
  onRefresh,
  accentClass,
  headerExtra,
  onMigrate,
  migrating,
  migrateDisabled,
  children,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  count: number;
  selectedCount?: number;
  loading: boolean;
  onRefresh: () => void;
  accentClass: string;
  headerExtra?: React.ReactNode;
  onMigrate?: () => void;
  migrating?: boolean;
  migrateDisabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={`glass-card flex min-h-[420px] flex-1 flex-col ${accentClass}`}>
      <div className="flex items-start justify-between gap-3 border-b border-white/5 px-4 py-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 rounded-lg bg-white/5 p-2">{icon}</div>
          <div>
            <h2 className="text-base font-semibold text-slate-100">{title}</h2>
            <p className="text-xs text-slate-500">{subtitle}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <span className="status-badge status-pending">{count} arquivos</span>
              {selectedCount !== undefined && (
                <span className="status-badge status-success">
                  {selectedCount} selecionados
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          {headerExtra}
          <button
            onClick={onRefresh}
            disabled={loading}
            className="btn-secondary !px-2.5 !py-2"
            aria-label="Atualizar"
          >
            {loading ? <span className="spinner" /> : <RefreshCw className="h-4 w-4" />}
          </button>
          {onMigrate && (
            <button
              onClick={onMigrate}
              disabled={migrateDisabled || migrating}
              className="btn-primary min-w-[180px] !py-2.5 text-sm shadow-lg shadow-[#733f97]/25"
            >
              {migrating ? (
                <>
                  <span className="spinner" />
                  Migrando...
                </>
              ) : (
                <>
                  <ArrowRightLeft className="h-4 w-4" />
                  Migrar selecionados
                </>
              )}
            </button>
          )}
        </div>
      </div>
      <div className="flex-1 overflow-auto p-4">{loading ? <LoadingState /> : children}</div>
    </div>
  );
}

function SelectableFileList({
  files,
  selectedIds,
  onToggle,
  onPreview,
  sizeColor,
}: {
  files: DriveFileItem[];
  selectedIds: Set<string>;
  onToggle: (id: string) => void;
  onPreview: (file: DriveFileItem) => void;
  sizeColor: string;
}) {
  return (
    <div className="space-y-1">
      {files.map((file) => {
        const selected = selectedIds.has(file.id);
        const canPreview = isPreviewableImage(file.name, file.mimeType);

        return (
          <div
            key={file.id}
            className={`file-row flex items-center gap-2 rounded-lg px-2 py-2.5 ${
              selected ? "bg-[#733f97]/15 ring-1 ring-[#733f97]/30" : ""
            }`}
          >
            <button
              type="button"
              onClick={() => onToggle(file.id)}
              className="shrink-0 text-[#c4b5fd] hover:text-white"
              aria-label={selected ? "Desmarcar" : "Selecionar"}
            >
              {selected ? (
                <CheckSquare className="h-5 w-5" />
              ) : (
                <Square className="h-5 w-5 text-slate-600" />
              )}
            </button>

            {canPreview ? (
              <button
                type="button"
                onClick={() => onPreview(file)}
                className="group relative h-10 w-10 shrink-0 overflow-hidden rounded-md border border-[#733f97]/30 bg-black/40"
                title="Pré-visualizar"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/api/drive/preview?fileId=${encodeURIComponent(file.id)}`}
                  alt=""
                  className="h-full w-full object-cover opacity-80 transition group-hover:opacity-100"
                  loading="lazy"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100">
                  <Eye className="h-4 w-4 text-white" />
                </span>
              </button>
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white/5">
                <FileText className="h-4 w-4 text-slate-600" />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-200">{file.name}</p>
              <p className="text-xs text-slate-500">
                {formatDate(file.modifiedTime)}
                {file.mimeType ? ` · ${file.mimeType.split("/").pop()}` : ""}
              </p>
            </div>

            <div className="flex shrink-0 flex-col items-end gap-1">
              <span className={`text-xs font-mono ${sizeColor}`}>
                {formatBytes(file.size)}
              </span>
              {canPreview && (
                <button
                  type="button"
                  onClick={() => onPreview(file)}
                  className="flex items-center gap-1 text-xs text-[#c4b5fd] hover:text-white"
                >
                  <Eye className="h-3 w-3" />
                  Ver
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ReadOnlyFileList({
  files,
  onPreview,
  sizeColor,
}: {
  files: { name: string; size: number; lastModified: string; contentType?: string }[];
  onPreview: (file: { name: string; contentType?: string }) => void;
  sizeColor: string;
}) {
  return (
    <div className="space-y-1">
      {files.map((file) => {
        const canPreview = isPreviewableImage(file.name, file.contentType);

        return (
          <div
            key={file.name}
            className="file-row flex items-center gap-2 rounded-lg px-2 py-2.5"
          >
            {canPreview ? (
              <button
                type="button"
                onClick={() => onPreview(file)}
                className="group relative h-10 w-10 shrink-0 overflow-hidden rounded-md border border-blue-500/30 bg-black/40"
                title="Pré-visualizar"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/api/blob/preview?name=${encodeURIComponent(file.name)}`}
                  alt=""
                  className="h-full w-full object-cover opacity-80 transition group-hover:opacity-100"
                  loading="lazy"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100">
                  <Eye className="h-4 w-4 text-white" />
                </span>
              </button>
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white/5">
                <FileText className="h-4 w-4 text-slate-600" />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-200">{file.name}</p>
              <p className="text-xs text-slate-500">
                {formatDate(file.lastModified)}
                {file.contentType ? ` · ${file.contentType.split("/").pop()}` : ""}
              </p>
            </div>

            <div className="flex shrink-0 flex-col items-end gap-1">
              <span className={`text-xs font-mono ${sizeColor}`}>
                {formatBytes(file.size)}
              </span>
              {canPreview && (
                <button
                  type="button"
                  onClick={() => onPreview(file)}
                  className="flex items-center gap-1 text-xs text-blue-300 hover:text-white"
                >
                  <Eye className="h-3 w-3" />
                  Ver
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16">
      <span className="spinner !h-8 !w-8 !border-[#733f97]/30 !border-t-[#c4b5fd]" />
      <p className="text-sm text-slate-400">Carregando...</p>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
      <FileText className="h-10 w-10 text-slate-700" />
      <p className="text-sm text-slate-500">{message}</p>
    </div>
  );
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="mb-3 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
      <p className="text-sm text-red-300">{message}</p>
    </div>
  );
}
