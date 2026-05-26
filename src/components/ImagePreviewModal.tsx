"use client";

import { useEffect } from "react";
import { X, Loader2, ImageIcon } from "lucide-react";

export interface PreviewTarget {
  source: "drive" | "blob";
  fileId?: string;
  fileName: string;
  mimeType?: string;
}

interface ImagePreviewModalProps {
  target: PreviewTarget | null;
  onClose: () => void;
}

function getPreviewUrl(target: PreviewTarget): string {
  if (target.source === "drive" && target.fileId) {
    return `/api/drive/preview?fileId=${encodeURIComponent(target.fileId)}`;
  }
  return `/api/blob/preview?name=${encodeURIComponent(target.fileName)}`;
}

export function ImagePreviewModal({ target, onClose }: ImagePreviewModalProps) {
  useEffect(() => {
    if (!target) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [target, onClose]);

  if (!target) return null;

  const previewUrl = getPreviewUrl(target);

  return (
    <div
      className="preview-overlay fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Pré-visualização: ${target.fileName}`}
    >
      <div
        className="preview-modal relative max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-[#733f97]/30 bg-[#12121a] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <ImageIcon className="h-5 w-5 shrink-0 text-[#c4b5fd]" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-100">
                {target.fileName}
              </p>
              <p className="text-xs text-slate-500">
                {target.source === "drive" ? "Google Drive" : "Azure Blob Storage"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex min-h-[280px] items-center justify-center bg-black/50 p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt={target.fileName}
            className="max-h-[70vh] max-w-full rounded-lg object-contain"
            onError={(e) => {
              const el = e.currentTarget;
              el.style.display = "none";
              const fallback = el.nextElementSibling as HTMLElement | null;
              if (fallback) fallback.style.display = "flex";
            }}
          />
          <div className="hidden flex-col items-center gap-2 text-slate-500">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p className="text-sm">Não foi possível carregar a imagem.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
