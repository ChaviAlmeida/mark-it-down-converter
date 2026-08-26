import React from 'react';
import {
  FileText,
  FileSpreadsheet,
  Presentation,
  Mic,
  Image as ImageIcon,
  Code,
  FileCheck,
  Loader2,
  AlertCircle,
  Play,
  RotateCcw,
  Trash2,
  CheckCircle2,
  Eye,
  Download,
  FolderArchive,
  Zap,
} from 'lucide-react';
import { ConvertedFileItem } from '../types';
import { formatFileSize, downloadMarkdownFile } from '../utils/fileHelpers';

interface BatchQueueProps {
  files: ConvertedFileItem[];
  selectedFileId: string | null;
  onSelectFile: (id: string) => void;
  onConvertFile: (id: string) => void;
  onConvertAll: () => void;
  onRemoveFile: (id: string) => void;
  onClearAll: () => void;
  isProcessing: boolean;
}

export const BatchQueue: React.FC<BatchQueueProps> = ({
  files,
  selectedFileId,
  onSelectFile,
  onConvertFile,
  onConvertAll,
  onRemoveFile,
  onClearAll,
  isProcessing,
}) => {
  if (files.length === 0) return null;

  const queuedCount = files.filter((f) => f.status === 'queued').length;
  const completedCount = files.filter((f) => f.status === 'completed').length;
  const convertingCount = files.filter((f) => f.status === 'converting').length;

  const getFormatIcon = (extension: string) => {
    const ext = extension.toLowerCase();
    if (['pdf'].includes(ext)) return <FileText className="w-4 h-4 text-rose-400" />;
    if (['docx', 'doc'].includes(ext)) return <FileText className="w-4 h-4 text-blue-400" />;
    if (['xlsx', 'xls', 'csv', 'tsv'].includes(ext)) return <FileSpreadsheet className="w-4 h-4 text-emerald-400" />;
    if (['pptx', 'ppt'].includes(ext)) return <Presentation className="w-4 h-4 text-amber-400" />;
    if (['mp3', 'wav', 'm4a', 'ogg'].includes(ext)) return <Mic className="w-4 h-4 text-purple-400" />;
    if (['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext)) return <ImageIcon className="w-4 h-4 text-teal-400" />;
    return <Code className="w-4 h-4 text-slate-400" />;
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
              Cola de Archivos Locales ({files.length})
            </h3>
            {completedCount > 0 && (
              <span className="text-[11px] font-semibold bg-emerald-950 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded-full">
                {completedCount} listos
              </span>
            )}
            {queuedCount > 0 && (
              <span className="text-[11px] font-semibold bg-cyan-950 text-cyan-300 border border-cyan-800 px-2 py-0.5 rounded-full">
                {queuedCount} pendientes
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Selecciona un archivo para ver su Markdown o procesa el lote completo
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex items-center space-x-2">
          {queuedCount > 0 && (
            <button
              id="btn-convert-all"
              onClick={onConvertAll}
              disabled={isProcessing}
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs transition-all shadow-md shadow-cyan-600/25 disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Procesando ({convertingCount})...</span>
                </>
              ) : (
                <>
                  <Zap className="w-3.5 h-3.5" />
                  <span>Convertir Todo ({queuedCount})</span>
                </>
              )}
            </button>
          )}

          <button
            onClick={onClearAll}
            disabled={isProcessing}
            className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-xl transition-colors disabled:opacity-40"
            title="Eliminar todos los archivos"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Queue File Items */}
      <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
        {files.map((file) => {
          const isSelected = file.id === selectedFileId;

          return (
            <div
              key={file.id}
              onClick={() => onSelectFile(file.id)}
              className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                isSelected
                  ? 'bg-slate-800/90 border-cyan-500/80 shadow-md shadow-cyan-950/40'
                  : 'bg-slate-850/40 border-slate-800 hover:bg-slate-800/60 hover:border-slate-700'
              }`}
            >
              {/* Left Details */}
              <div className="flex items-center space-x-3 min-w-0 flex-1">
                <div className="p-2 rounded-lg bg-slate-900 border border-slate-750 shrink-0">
                  {getFormatIcon(file.extension)}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-xs sm:text-sm text-slate-200 truncate">
                      {file.name}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded uppercase font-medium bg-slate-800 text-slate-400 shrink-0">
                      {file.extension}
                    </span>
                  </div>

                  <div className="flex items-center space-x-3 text-[11px] text-slate-400 mt-0.5">
                    <span>{formatFileSize(file.size)}</span>
                    {file.stats && (
                      <>
                        <span>•</span>
                        <span>{file.stats.wordCount.toLocaleString()} palabras</span>
                        <span>•</span>
                        <span>{file.stats.tokenEstimate.toLocaleString()} tokens</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Status & Actions */}
              <div className="flex items-center space-x-2 shrink-0">
                {file.status === 'queued' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onConvertFile(file.id);
                    }}
                    disabled={isProcessing}
                    className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-800 text-cyan-300 text-xs font-medium transition-colors"
                  >
                    <Play className="w-3 h-3" />
                    <span>Convertir</span>
                  </button>
                )}

                {file.status === 'converting' && (
                  <div className="flex items-center space-x-1.5 text-xs text-cyan-400 font-medium px-2.5 py-1 rounded-lg bg-cyan-950/50 border border-cyan-800/40 animate-pulse">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Convirtiendo...</span>
                  </div>
                )}

                {file.status === 'completed' && (
                  <div className="flex items-center space-x-1.5">
                    <span className="inline-flex items-center space-x-1 text-[11px] text-emerald-400 bg-emerald-950/60 border border-emerald-800/50 px-2 py-0.5 rounded-md font-medium">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Listo</span>
                    </span>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (file.markdown) downloadMarkdownFile(file.name, file.markdown);
                      }}
                      className="p-1.5 text-slate-400 hover:text-emerald-300 hover:bg-slate-750 rounded-lg transition-colors"
                      title="Descargar archivo Markdown (.md)"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {file.status === 'error' && (
                  <div className="flex items-center space-x-1.5">
                    <span
                      className="inline-flex items-center space-x-1 text-[11px] text-rose-400 bg-rose-950/60 border border-rose-800/50 px-2 py-0.5 rounded-md font-medium"
                      title={file.error || 'Error al convertir'}
                    >
                      <AlertCircle className="w-3 h-3" />
                      <span>Error</span>
                    </span>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onConvertFile(file.id);
                      }}
                      disabled={isProcessing}
                      className="flex items-center space-x-1 px-2 py-0.5 rounded-md bg-rose-950 hover:bg-rose-900 border border-rose-700 text-rose-200 text-[11px] font-medium transition-colors"
                      title="Reintentar conversión"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reintentar</span>
                    </button>
                  </div>
                )}

                {/* Remove button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveFile(file.id);
                  }}
                  disabled={isProcessing && file.status === 'converting'}
                  className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                  title="Eliminar de la lista"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
