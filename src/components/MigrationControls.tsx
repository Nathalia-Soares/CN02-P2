"use client";

import { CheckCircle2, XCircle, Terminal, ScrollText } from "lucide-react";
import { formatBytes } from "@/lib/utils";

export interface TransferLogEntry {
  fileName: string;
  status: "success" | "error" | "pending";
  message: string;
  size?: number;
  timestamp: string;
}

interface TransferLogProps {
  logs: TransferLogEntry[];
  summary?: { total: number; success: number; failed: number } | null;
}

export function TransferLog({ logs, summary }: TransferLogProps) {
  return (
    <section className="terminal-log overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blue-500/15 bg-black/40 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-cyan-500/10 p-2">
            <Terminal className="h-5 w-5 text-cyan-400" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-200">
              Log de Transferência
            </h2>
            <p className="text-xs text-slate-500">Histórico em tempo real</p>
          </div>
        </div>
        {summary && (
          <div className="flex flex-wrap gap-2">
            <span className="status-badge status-pending">{summary.total} total</span>
            <span className="status-badge status-success">{summary.success} ok</span>
            {summary.failed > 0 && (
              <span className="status-badge status-error">{summary.failed} erros</span>
            )}
          </div>
        )}
      </div>

      <div className="max-h-72 overflow-auto p-4 text-sm">
        {logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-10 text-slate-600">
            <ScrollText className="h-8 w-8" />
            <p>Nenhuma transferência realizada ainda.</p>
          </div>
        ) : (
          <div className="space-y-0.5 font-mono">
            {logs.map((log, i) => (
              <LogLine key={`${log.fileName}-${i}`} log={log} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function LogLine({ log }: { log: TransferLogEntry }) {
  const time = new Date(log.timestamp).toLocaleTimeString("pt-BR");

  return (
    <div
      className={`flex items-start gap-2 rounded px-2 py-1.5 ${
        log.status === "success"
          ? "text-emerald-400/90"
          : log.status === "error"
            ? "text-red-400/90"
            : "text-blue-400/90"
      }`}
    >
      {log.status === "success" ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
      ) : log.status === "error" ? (
        <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
      ) : (
        <span className="spinner mt-0.5 shrink-0" />
      )}
      <span className="shrink-0 text-slate-600">[{time}]</span>
      <span className="min-w-0 break-words">
        <span className="text-slate-400">{log.fileName}</span>
        {log.size ? ` · ${formatBytes(log.size)}` : ""}
        <span className="text-slate-500"> — {log.message}</span>
      </span>
    </div>
  );
}
