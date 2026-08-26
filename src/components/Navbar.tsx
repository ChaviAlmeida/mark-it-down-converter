import React from 'react';
import { FileCode2, Sparkles, FolderArchive, Settings2, History, RotateCcw, Download } from 'lucide-react';
import { ConvertedFileItem } from '../types';

interface NavbarProps {
  files: ConvertedFileItem[];
  onOpenSettings: () => void;
  onOpenHistory: () => void;
  onOpenSamples: () => void;
  onReset: () => void;
  onDownloadZip: () => void;
  isProcessing: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  files,
  onOpenSettings,
  onOpenHistory,
  onOpenSamples,
  onReset,
  onDownloadZip,
  isProcessing,
}) => {
  const completedCount = files.filter((f) => f.status === 'completed').length;

  return (
    <header id="app-header" className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur border-b border-slate-800 text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand & Logo */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 text-white font-bold">
            <FileCode2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-bold tracking-tight text-white">MarkItDown Studio</h1>
              <span className="text-[11px] font-semibold uppercase tracking-wider bg-cyan-950 text-cyan-400 border border-cyan-800/60 px-2 py-0.5 rounded-md">
                v2.5
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Conversor de documentos a Markdown estructurado con soporte local
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Samples Button */}
          <button
            id="btn-open-samples"
            onClick={onOpenSamples}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-750 border border-slate-700/80 transition-colors"
            title="Ver archivos de muestra interactivos"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">Archivos de Muestra</span>
          </button>

          {/* History Drawer Trigger */}
          <button
            id="btn-open-history"
            onClick={onOpenHistory}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-750 border border-slate-700/80 transition-colors"
            title="Historial de conversiones"
          >
            <History className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden md:inline">Historial</span>
          </button>

          {/* Settings Trigger */}
          <button
            id="btn-open-settings"
            onClick={onOpenSettings}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-750 border border-slate-700/80 transition-colors"
            title="Ajustes de formato y opciones de MarkItDown"
          >
            <Settings2 className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden md:inline">Ajustes</span>
          </button>

          {/* Batch Download ZIP Button if completed files exist */}
          {completedCount > 1 && (
            <button
              id="btn-download-all-zip"
              onClick={onDownloadZip}
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-emerald-300 bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700/60 shadow-sm transition-colors"
              title="Descargar todos los archivos convertidos en un paquete ZIP"
            >
              <FolderArchive className="w-3.5 h-3.5 text-emerald-400" />
              <span>Descargar ZIP ({completedCount})</span>
            </button>
          )}

          {/* Reset Queue Button */}
          {files.length > 0 && (
            <button
              id="btn-reset-queue"
              onClick={onReset}
              disabled={isProcessing}
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-40"
              title="Limpiar cola de archivos"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
