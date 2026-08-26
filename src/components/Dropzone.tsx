import React, { useRef, useState } from 'react';
import {
  UploadCloud,
  FileText,
  FileSpreadsheet,
  Presentation,
  FileCheck2,
  Mic,
  Image as ImageIcon,
  Code,
  FolderOpen,
  Sparkles,
} from 'lucide-react';
import { SAMPLE_DOCUMENTS } from '../utils/sampleData';

interface DropzoneProps {
  onFilesSelected: (files: File[]) => void;
  onLoadSample: (sampleId: string) => void;
  isProcessing: boolean;
}

export const Dropzone: React.FC<DropzoneProps> = ({
  onFilesSelected,
  onLoadSample,
  isProcessing,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isProcessing) setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    if (isProcessing) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFiles = Array.from(e.dataTransfer.files);
      onFilesSelected(droppedFiles);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selected = Array.from(e.target.files);
      onFilesSelected(selected);
      // Reset value so identical files can be selected again
      e.target.value = '';
    }
  };

  const handleOpenExplorer = () => {
    if (!isProcessing && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="w-full space-y-4">
      {/* Main Drag and Drop Card */}
      <div
        id="file-dropzone-container"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleOpenExplorer}
        className={`relative group cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-300 p-8 sm:p-10 text-center flex flex-col items-center justify-center overflow-hidden ${
          isDragOver
            ? 'border-cyan-500 bg-cyan-950/30 shadow-2xl shadow-cyan-500/20 scale-[1.005]'
            : 'border-slate-700/80 bg-slate-900/60 hover:border-cyan-600/70 hover:bg-slate-850/60 shadow-lg shadow-black/30'
        } ${isProcessing ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={handleInputChange}
          accept=".pdf,.docx,.doc,.xlsx,.xls,.pptx,.ppt,.csv,.tsv,.txt,.md,.json,.xml,.html,.htm,.png,.jpg,.jpeg,.webp,.mp3,.wav,.m4a"
        />

        {/* Animated Glow Accent */}
        <div className="absolute -top-24 -right-24 w-60 h-60 bg-cyan-500/10 rounded-full blur-3xl group-hover:bg-cyan-500/20 transition-all pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-60 h-60 bg-blue-500/10 rounded-full blur-3xl group-hover:bg-blue-500/20 transition-all pointer-events-none" />

        {/* Icon */}
        <div className="w-16 h-16 mb-4 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700/80 flex items-center justify-center text-cyan-400 group-hover:scale-110 group-hover:text-cyan-300 group-hover:border-cyan-500/60 transition-transform shadow-inner">
          <UploadCloud className="w-8 h-8" />
        </div>

        {/* Primary Call to Action */}
        <h3 className="text-lg sm:text-xl font-semibold text-slate-100 mb-1.5 tracking-tight">
          Arrastra tus archivos aquí o{' '}
          <span className="text-cyan-400 underline underline-offset-4 decoration-cyan-500/50 group-hover:text-cyan-300">
            explora tu equipo local
          </span>
        </h3>
        <p className="text-sm text-slate-400 max-w-lg mb-6 leading-relaxed">
          Carga documentos desde tu explorador de archivos local para convertirlos a Markdown limpio, tablas formateadas, diagramas y transcripciones de audio.
        </p>

        {/* Button */}
        <div className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-medium text-sm shadow-md shadow-cyan-600/25 transition-colors">
          <FolderOpen className="w-4 h-4" />
          <span>Abrir Explorador de Archivos</span>
        </div>

        {/* Supported Formats Grid / Badges */}
        <div className="mt-8 pt-6 border-t border-slate-800/80 w-full max-w-2xl flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-rose-950/60 border border-rose-800/40 text-rose-300 font-medium">
            <FileText className="w-3.5 h-3.5" />
            <span>PDF</span>
          </span>
          <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-blue-950/60 border border-blue-800/40 text-blue-300 font-medium">
            <FileText className="w-3.5 h-3.5" />
            <span>Word (DOCX)</span>
          </span>
          <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-emerald-950/60 border border-emerald-800/40 text-emerald-300 font-medium">
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Excel & CSV</span>
          </span>
          <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-amber-950/60 border border-amber-800/40 text-amber-300 font-medium">
            <Presentation className="w-3.5 h-3.5" />
            <span>PowerPoint</span>
          </span>
          <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-purple-950/60 border border-purple-800/40 text-purple-300 font-medium">
            <Mic className="w-3.5 h-3.5" />
            <span>Audio (MP3/WAV)</span>
          </span>
          <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-teal-950/60 border border-teal-800/40 text-teal-300 font-medium">
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Imágenes & OCR</span>
          </span>
          <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 font-medium">
            <Code className="w-3.5 h-3.5" />
            <span>HTML / JSON / TXT</span>
          </span>
        </div>
      </div>

      {/* Quick Test Samples Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-2.5">
          <div className="p-1.5 bg-amber-500/10 border border-amber-500/30 rounded-lg text-amber-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-200">¿Quieres probar sin subir archivos?</p>
            <p className="text-[11px] text-slate-400">Prueba instantáneamente con documentos de muestra preconfigurados:</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 w-full sm:w-auto">
          {SAMPLE_DOCUMENTS.map((sample) => (
            <button
              key={sample.id}
              onClick={(e) => {
                e.stopPropagation();
                onLoadSample(sample.id);
              }}
              className="text-xs px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-750 hover:text-cyan-300 border border-slate-700/80 text-slate-300 transition-colors flex items-center space-x-1"
              title={sample.description}
            >
              <FileCheck2 className="w-3 h-3 text-cyan-400" />
              <span>{sample.extension.toUpperCase()}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
