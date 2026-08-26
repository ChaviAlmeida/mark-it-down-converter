import React from 'react';
import { X, History, Trash2, Download, FileCode, Clock, ArrowRight } from 'lucide-react';
import { ConvertedFileItem } from '../types';
import { formatFileSize, downloadMarkdownFile } from '../utils/fileHelpers';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: ConvertedFileItem[];
  onSelectHistoryItem: (item: ConvertedFileItem) => void;
  onClearHistory: () => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  history,
  onSelectHistoryItem,
  onClearHistory,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border-l border-slate-800 w-full max-w-md h-full flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-cyan-950/80 border border-cyan-800/60 text-cyan-400">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
                Historial de Conversiones
              </h3>
              <p className="text-xs text-slate-400">{history.length} documentos guardados</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {history.length === 0 ? (
            <div className="text-center py-16 px-4">
              <Clock className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <p className="text-sm text-slate-400 font-medium">No hay conversiones guardadas aún</p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                Los archivos que conviertas se archivarán aquí para que puedas acceder a ellos en cualquier momento.
              </p>
            </div>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  onSelectHistoryItem(item);
                  onClose();
                }}
                className="p-3.5 rounded-xl border border-slate-800 bg-slate-850/40 hover:bg-slate-800 hover:border-cyan-500/60 transition-all cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <FileCode className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span className="text-xs sm:text-sm font-semibold text-slate-200 truncate group-hover:text-cyan-300">
                      {item.name}
                    </span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (item.markdown) downloadMarkdownFile(item.name, item.markdown);
                    }}
                    className="p-1 text-slate-400 hover:text-emerald-300 hover:bg-slate-750 rounded transition-colors shrink-0"
                    title="Descargar Markdown"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2 pt-2 border-t border-slate-800/80">
                  <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                  <span>{item.stats?.wordCount || 0} palabras</span>
                  <span className="uppercase text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                    {item.extension}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Drawer Footer */}
        {history.length > 0 && (
          <div className="p-4 border-t border-slate-800 bg-slate-900/90 flex justify-between items-center">
            <button
              onClick={onClearHistory}
              className="text-xs text-rose-400 hover:text-rose-300 flex items-center space-x-1.5 px-3 py-1.5 rounded-lg hover:bg-rose-950/40 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Vaciar Historial</span>
            </button>

            <button
              onClick={onClose}
              className="text-xs px-4 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-200 rounded-lg transition-colors"
            >
              Cerrar
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
