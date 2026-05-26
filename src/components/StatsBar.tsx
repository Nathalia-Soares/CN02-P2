"use client";

import { HardDrive, Cloud, ArrowRightLeft } from "lucide-react";

interface StatsBarProps {
  driveCount: number;
  blobCount: number;
  systemReady: boolean;
}

export function StatsBar({ driveCount, blobCount, systemReady }: StatsBarProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div className="stat-card flex items-center gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#733f97]/20">
          <HardDrive className="h-5 w-5 text-[#c4b5fd]" />
        </div>
        <div>
          <p className="text-2xl font-bold text-slate-100">{driveCount}</p>
          <p className="text-xs text-slate-500">Arquivos na origem</p>
        </div>
      </div>

      <div className="stat-card flex items-center gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-500/15">
          <Cloud className="h-5 w-5 text-blue-400" />
        </div>
        <div>
          <p className="text-2xl font-bold text-slate-100">{blobCount}</p>
          <p className="text-xs text-slate-500">Arquivos no destino</p>
        </div>
      </div>

      <div className="stat-card flex items-center gap-4">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-lg ${
            systemReady ? "bg-emerald-500/15" : "bg-red-500/15"
          }`}
        >
          <ArrowRightLeft
            className={`h-5 w-5 ${systemReady ? "text-emerald-400" : "text-red-400"}`}
          />
        </div>
        <div>
          <p className="text-2xl font-bold text-slate-100">
            {systemReady ? "Pronto" : "Pendente"}
          </p>
          <p className="text-xs text-slate-500">Status do sistema</p>
        </div>
      </div>
    </div>
  );
}
