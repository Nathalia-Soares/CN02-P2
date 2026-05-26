"use client";

import {
  Cloud,
  HardDrive,
  ArrowRightLeft,
  Activity,
  ChevronRight,
} from "lucide-react";

interface SidebarProps {
  googleConfigured: boolean;
  azureConfigured: boolean;
  selectedCount: number;
  onMigrate: () => void;
  migrating: boolean;
  migrateDisabled: boolean;
}

export function Sidebar({
  googleConfigured,
  azureConfigured,
  selectedCount,
  onMigrate,
  migrating,
  migrateDisabled,
}: SidebarProps) {
  const systemReady = googleConfigured && azureConfigured;

  return (
    <aside className="sidebar-panel flex w-full flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:w-72">
      <div className="flex flex-1 flex-col gap-6 p-6">
        <div className="flex items-center gap-3">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
            style={{ backgroundColor: "#733f97" }}
          >
            <ArrowRightLeft className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold leading-tight">
              <span className="gradient-text">CN02</span>
            </h1>
            <p className="text-xs text-slate-500">Migração de Arquivos</p>
          </div>
        </div>

        <div className="rounded-xl border border-purple-500/15 bg-black/20 p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Fluxo de dados
          </p>
          <div className="flex flex-col gap-2">
            <FlowStep
              icon={<HardDrive className="h-4 w-4" />}
              label="Google Drive"
              active={googleConfigured}
            />
            <div className="flex justify-center py-0.5">
              <ChevronRight className="h-4 w-4 rotate-90 text-[#733f97]" />
            </div>
            <FlowStep
              icon={<Cloud className="h-4 w-4" />}
              label="Azure Blob"
              active={azureConfigured}
            />
          </div>
        </div>

        <nav className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Conexões
          </p>
          <StatusRow
            icon={<HardDrive className="h-4 w-4" />}
            label="Google Drive"
            active={googleConfigured}
          />
          <StatusRow
            icon={<Cloud className="h-4 w-4" />}
            label="Azure Blob"
            active={azureConfigured}
          />
          <StatusRow
            icon={<Activity className="h-4 w-4" />}
            label="Sistema"
            active={systemReady}
          />
        </nav>

        <div className="mt-auto space-y-3">
          <p className="text-xs text-slate-500 leading-relaxed">
            Selecione os arquivos na origem e migre apenas os marcados para o
            Azure Blob Storage.
          </p>
          {selectedCount > 0 && (
            <p className="rounded-lg bg-[#733f97]/15 px-3 py-2 text-center text-sm font-medium text-[#c4b5fd]">
              {selectedCount} arquivo{selectedCount !== 1 ? "s" : ""} selecionado
              {selectedCount !== 1 ? "s" : ""}
            </p>
          )}
          <button
            onClick={onMigrate}
            disabled={migrateDisabled || migrating}
            className="btn-primary w-full py-3"
          >
            {migrating ? (
              <>
                <span className="spinner" />
                Migrando...
              </>
            ) : (
              <>
                <ArrowRightLeft className="h-5 w-5" />
                Migrar selecionados
              </>
            )}
          </button>
        </div>
      </div>
    </aside>
  );
}

function FlowStep({
  icon,
  label,
  active,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
        active
          ? "bg-[#733f97]/15 text-slate-200"
          : "bg-white/5 text-slate-500"
      }`}
    >
      <span className={active ? "text-[#c4b5fd]" : "text-slate-600"}>{icon}</span>
      {label}
    </div>
  );
}

function StatusRow({
  icon,
  label,
  active,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm ${
        active
          ? "border border-emerald-500/20 bg-emerald-500/5 text-emerald-400"
          : "border border-red-500/20 bg-red-500/5 text-red-400"
      }`}
    >
      <span className="flex items-center gap-2">
        {icon}
        {label}
      </span>
      <span
        className={`h-2 w-2 rounded-full ${active ? "bg-emerald-400" : "bg-red-400 animate-pulse-glow"}`}
      />
    </div>
  );
}
