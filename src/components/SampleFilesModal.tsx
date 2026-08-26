import React from 'react';
import { X, Sparkles, FileText, FileSpreadsheet, Presentation, Mic, ArrowRight } from 'lucide-react';
import { SAMPLE_DOCUMENTS } from '../utils/sampleData';
import { formatFileSize } from '../utils/fileHelpers';

interface SampleFilesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSample: (sampleId: string) => void;
}

export const SampleFilesModal: React.FC<SampleFilesModalProps> = ({
  isOpen,
  onClose,
  onSelectSample,
}) => {
  if (!isOpen) return null;

  const getIcon = (ext: string) => {
    switch (ext) {
      case 'xlsx':
        return <FileSpreadsheet className="w-5 h-5 text-emerald-400" />;
      case 'docx':
        return <FileText className="w-5 h-5 text-blue-400" />;
      case 'pptx':
        return <Presentation className="w-5 h-5 text-amber-400" />;
      case 'mp3':
        return <Mic className="w-5 h-5 text-purple-400" />;
      default:
        return <FileText className="w-5 h-5 text-cyan-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-750 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-amber-950/80 border border-amber-800/60 text-amber-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-100">Archivos de Muestra Preconfigurados</h3>
              <p className="text-xs text-slate-400">
                Selecciona cualquier ejemplo para ver la conversión y fidelidad de MarkItDown
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-3">
          {SAMPLE_DOCUMENTS.map((sample) => (
            <div
              key={sample.id}
              onClick={() => {
                onSelectSample(sample.id);
                onClose();
              }}
              className="p-4 rounded-xl border border-slate-800 bg-slate-850/50 hover:bg-slate-800 hover:border-cyan-500/60 transition-all cursor-pointer group flex items-center justify-between gap-4"
            >
              <div className="flex items-start space-x-3.5 min-w-0">
                <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-750 shrink-0 group-hover:scale-105 transition-transform">
                  {getIcon(sample.extension)}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h4 className="text-sm font-semibold text-slate-200 group-hover:text-cyan-300 transition-colors">
                      {sample.name}
                    </h4>
                    <span className="text-[10px] px-2 py-0.5 rounded uppercase font-bold bg-slate-800 text-slate-400">
                      {sample.extension}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{sample.description}</p>
                  <div className="flex items-center space-x-2 text-[11px] text-slate-500 mt-1.5">
                    <span>{sample.category}</span>
                    <span>•</span>
                    <span>{formatFileSize(sample.size)}</span>
                  </div>
                </div>
              </div>

              <div className="shrink-0 p-2 rounded-lg bg-slate-800 group-hover:bg-cyan-600 text-slate-400 group-hover:text-white transition-all shadow-sm">
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
