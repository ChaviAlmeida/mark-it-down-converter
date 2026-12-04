import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Dropzone } from './components/Dropzone';
import { BatchQueue } from './components/BatchQueue';
import { MarkdownWorkspace } from './components/MarkdownWorkspace';
import { ConversionSettingsModal } from './components/ConversionSettingsModal';
import { SampleFilesModal } from './components/SampleFilesModal';
import { HistoryDrawer } from './components/HistoryDrawer';
import { ConvertedFileItem, ConversionOptions, AIAction } from './types';
import { SAMPLE_DOCUMENTS } from './utils/sampleData';
import { getFileExtension, downloadAllAsZip } from './utils/fileHelpers';
import confetti from 'canvas-confetti';
import { AlertCircle, Sparkles, CheckCircle2, ShieldCheck, Zap, Info } from 'lucide-react';

const STORAGE_KEY_HISTORY = 'markitdown_history_v2';
const STORAGE_KEY_OPTIONS = 'markitdown_options_v2';

const DEFAULT_OPTIONS: ConversionOptions = {
  style: 'gfm',
  extractTables: true,
  describeImages: true,
  includeMetadata: true,
  language: 'auto',
  customInstructions: '',
};

export default function App() {
  const [files, setFiles] = useState<ConvertedFileItem[]>([]);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [options, setOptions] = useState<ConversionOptions>(DEFAULT_OPTIONS);
  const [history, setHistory] = useState<ConvertedFileItem[]>([]);
  
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSamplesOpen, setIsSamplesOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAIActionLoading, setIsAIActionLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Load saved options and history from localStorage on startup
  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem(STORAGE_KEY_HISTORY);
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
      const savedOptions = localStorage.getItem(STORAGE_KEY_OPTIONS);
      if (savedOptions) {
        setOptions(JSON.parse(savedOptions));
      }
    } catch {
      // ignore storage access errors
    }

    // Auto-load sample document for initial great first impression
    if (files.length === 0) {
      const initialSample = SAMPLE_DOCUMENTS[0];
      const initialItem: ConvertedFileItem = {
        id: `sample-${Date.now()}`,
        name: initialSample.name,
        size: initialSample.size,
        type: initialSample.type,
        extension: initialSample.extension,
        status: 'completed',
        progress: 100,
        markdown: initialSample.content,
        stats: {
          wordCount: initialSample.content.split(/\s+/).filter(Boolean).length,
          charCount: initialSample.content.length,
          readingTimeMinutes: 2,
          tokenEstimate: Math.ceil(initialSample.content.length / 4),
        },
        engine: 'MarkItDown Engine (Demo Activo)',
        timestamp: Date.now(),
        optionsSnapshot: DEFAULT_OPTIONS,
      };
      setFiles([initialItem]);
      setSelectedFileId(initialItem.id);
    }
  }, []);

  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleSaveOptions = (newOptions: ConversionOptions) => {
    setOptions(newOptions);
    try {
      localStorage.setItem(STORAGE_KEY_OPTIONS, JSON.stringify(newOptions));
    } catch {
      // ignore
    }
    showToast('Ajustes de conversión actualizados', 'info');
  };

  const saveToHistory = (item: ConvertedFileItem) => {
    setHistory((prev) => {
      const filtered = prev.filter((h) => h.name !== item.name);
      const updated = [item, ...filtered].slice(0, 30); // keep last 30
      try {
        localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(STORAGE_KEY_HISTORY);
    } catch {
      // ignore
    }
    showToast('Historial vaciado correctamente', 'info');
  };

  // Handle files selected from local explorer or dropzone
  const handleFilesSelected = (newFiles: File[]) => {
    const newItems: ConvertedFileItem[] = newFiles.map((file) => {
      const ext = getFileExtension(file.name);
      return {
        id: `file-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
        name: file.name,
        size: file.size,
        type: file.type || 'application/octet-stream',
        extension: ext || 'txt',
        status: 'queued',
        progress: 0,
        originalFile: file,
        timestamp: Date.now(),
        optionsSnapshot: { ...options },
      };
    });

    setFiles((prev) => [...prev, ...newItems]);
    if (newItems.length > 0) {
      setSelectedFileId(newItems[0].id);
      showToast(`${newItems.length} archivo(s) añadido(s) a la cola de conversión`, 'info');
    }
  };

  // Convert a single file by ID
  const convertSingleFile = async (fileId: string): Promise<boolean> => {
    const target = files.find((f) => f.id === fileId);
    if (!target) return false;

    // If it's a sample with content already, mark as completed
    if (target.markdown && target.status === 'completed') {
      return true;
    }

    if (!target.originalFile) {
      setFiles((prev) =>
        prev.map((f) =>
          f.id === fileId ? { ...f, status: 'error', error: 'Archivo binario no disponible.' } : f
        )
      );
      return false;
    }

    // Set status to converting
    setFiles((prev) =>
      prev.map((f) => (f.id === fileId ? { ...f, status: 'converting', progress: 30 } : f))
    );

    try {
      const formData = new FormData();
      formData.append('file', target.originalFile);
      formData.append('options', JSON.stringify(options));

      const res = await fetch('/api/convert', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Error del servidor HTTP ${res.status}`);
      }

      const data = await res.json();
      const completedItem: ConvertedFileItem = {
        ...target,
        status: 'completed',
        progress: 100,
        markdown: data.markdown,
        stats: data.stats,
        engine: data.conversionEngine || 'MarkItDown Engine',
        timestamp: Date.now(),
      };

      setFiles((prev) => prev.map((f) => (f.id === fileId ? completedItem : f)));
      saveToHistory(completedItem);
      return true;
    } catch (err: any) {
      console.error('Error in conversion:', err);
      const errMsg = err.message || 'Error desconocido al convertir el archivo.';
      setFiles((prev) =>
        prev.map((f) => (f.id === fileId ? { ...f, status: 'error', error: errMsg } : f))
      );
      showToast(errMsg, 'error');
      return false;
    }
  };

  // Convert all queued files
  const handleConvertAll = async () => {
    const queued = files.filter((f) => f.status === 'queued');
    if (queued.length === 0) return;

    setIsProcessing(true);
    let successCount = 0;

    for (const item of queued) {
      const ok = await convertSingleFile(item.id);
      if (ok) successCount++;
    }

    setIsProcessing(false);

    if (successCount > 0) {
      confetti({
        particleCount: 70,
        spread: 80,
        origin: { y: 0.6 },
      });
      showToast(`¡Conversión completada! ${successCount} archivo(s) procesados.`, 'success');
    }
  };

  // Load sample file
  const handleLoadSample = (sampleId: string) => {
    const sample = SAMPLE_DOCUMENTS.find((s) => s.id === sampleId);
    if (!sample) return;

    const sampleItem: ConvertedFileItem = {
      id: `sample-${Date.now()}`,
      name: sample.name,
      size: sample.size,
      type: sample.type,
      extension: sample.extension,
      status: 'completed',
      progress: 100,
      markdown: sample.content,
      stats: {
        wordCount: sample.content.split(/\s+/).filter(Boolean).length,
        charCount: sample.content.length,
        readingTimeMinutes: Math.max(1, Math.ceil(sample.content.length / 800)),
        tokenEstimate: Math.ceil(sample.content.length / 4),
      },
      engine: 'MarkItDown Engine (Muestra)',
      timestamp: Date.now(),
      optionsSnapshot: { ...options },
    };

    setFiles((prev) => [sampleItem, ...prev]);
    setSelectedFileId(sampleItem.id);
    saveToHistory(sampleItem);
    showToast(`Muestra "${sample.name}" cargada correctamente`, 'success');
  };

  // Perform AI action (Summarize, Polish, Translate, Extract Tables, TOC)
  const handlePerformAIAction = async (action: AIAction, targetLang?: string) => {
    const activeFile = files.find((f) => f.id === selectedFileId);
    if (!activeFile || !activeFile.markdown) return;

    setIsAIActionLoading(true);
    try {
      const res = await fetch('/api/ai-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          markdown: activeFile.markdown,
          action,
          targetLanguage: targetLang,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Error al ejecutar la acción de IA');
      }

      const data = await res.json();
      const updatedMarkdown = data.result;

      // Update active file
      const updatedItem: ConvertedFileItem = {
        ...activeFile,
        markdown: updatedMarkdown,
        stats: {
          wordCount: updatedMarkdown.split(/\s+/).filter(Boolean).length,
          charCount: updatedMarkdown.length,
          readingTimeMinutes: Math.max(1, Math.ceil(updatedMarkdown.split(/\s+/).length / 200)),
          tokenEstimate: Math.ceil(updatedMarkdown.length / 4),
        },
      };

      setFiles((prev) => prev.map((f) => (f.id === activeFile.id ? updatedItem : f)));
      saveToHistory(updatedItem);
      showToast('Transformación de MarkItDown aplicada con éxito', 'success');
    } catch (err: any) {
      console.error(err);
      showToast(err.message || 'Error al procesar la acción', 'error');
    } finally {
      setIsAIActionLoading(false);
    }
  };

  // Update markdown manually in editor
  const handleUpdateMarkdown = (id: string, newMarkdown: string) => {
    setFiles((prev) =>
      prev.map((f) => {
        if (f.id === id) {
          const wordCount = newMarkdown.split(/\s+/).filter(Boolean).length;
          return {
            ...f,
            markdown: newMarkdown,
            stats: {
              wordCount,
              charCount: newMarkdown.length,
              readingTimeMinutes: Math.max(1, Math.ceil(wordCount / 200)),
              tokenEstimate: Math.ceil(newMarkdown.length / 4),
            },
          };
        }
        return f;
      })
    );
  };

  const handleRemoveFile = (id: string) => {
    setFiles((prev) => {
      const filtered = prev.filter((f) => f.id !== id);
      if (selectedFileId === id) {
        setSelectedFileId(filtered.length > 0 ? filtered[0].id : null);
      }
      return filtered;
    });
  };

  const handleClearAll = () => {
    setFiles([]);
    setSelectedFileId(null);
    showToast('Cola de archivos limpiada', 'info');
  };

  const activeFile = files.find((f) => f.id === selectedFileId);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-white">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 animate-in slide-in-from-bottom-5 duration-200">
          <div
            className={`flex items-center space-x-2 px-4 py-3 rounded-xl shadow-2xl text-xs sm:text-sm font-medium border ${
              toastMessage.type === 'error'
                ? 'bg-rose-950 border-rose-800 text-rose-200'
                : toastMessage.type === 'info'
                ? 'bg-slate-900 border-cyan-800 text-cyan-200'
                : 'bg-emerald-950 border-emerald-800 text-emerald-200'
            }`}
          >
            {toastMessage.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            ) : toastMessage.type === 'info' ? (
              <Info className="w-4 h-4 text-cyan-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span>{toastMessage.text}</span>
          </div>
        </div>
      )}

      {/* Main Top Navbar */}
      <Navbar
        files={files}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenSamples={() => setIsSamplesOpen(true)}
        onReset={handleClearAll}
        onDownloadZip={() => downloadAllAsZip(files)}
        isProcessing={isProcessing}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Upload Zone */}
        <Dropzone
          onFilesSelected={handleFilesSelected}
          onLoadSample={handleLoadSample}
          isProcessing={isProcessing}
        />

        {/* Batch Queue Section */}
        <BatchQueue
          files={files}
          selectedFileId={selectedFileId}
          onSelectFile={(id) => setSelectedFileId(id)}
          onConvertFile={convertSingleFile}
          onConvertAll={handleConvertAll}
          onRemoveFile={handleRemoveFile}
          onClearAll={handleClearAll}
          isProcessing={isProcessing}
        />

        {/* Active Converted File Workspace */}
        {activeFile && activeFile.markdown && activeFile.status === 'completed' && (
          <div className="space-y-4">
            <MarkdownWorkspace
              file={activeFile}
              onUpdateMarkdown={handleUpdateMarkdown}
              onPerformAIAction={handlePerformAIAction}
              isAIActionLoading={isAIActionLoading}
            />
          </div>
        )}

        {/* Empty State / Feature Badges when no files are loaded */}
        {files.length === 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
              <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-cyan-800/60 flex items-center justify-center text-cyan-400 mb-3 font-bold">
                <Zap className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-200 mb-1">Conversión Multiformato Directa</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Convierte PDFs, hojas de cálculo Excel, audios y documentos Word a Markdown estructurado. Revisa el resultado antes de reutilizarlo.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
              <div className="w-10 h-10 rounded-xl bg-blue-950/80 border border-blue-800/60 flex items-center justify-center text-blue-400 mb-3 font-bold">
                <Sparkles className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-200 mb-1">Preservación de Tablas & OCR</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Extrae tablas y texto. Para gráficos y diagramas, contrasta las descripciones con el original.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
              <div className="w-10 h-10 rounded-xl bg-indigo-950/80 border border-indigo-800/60 flex items-center justify-center text-indigo-400 mb-3 font-bold">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-200 mb-1">Exportación en Lote (.md / .zip)</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Descarga archivos individuales, copia al portapapeles o genera paquetes ZIP completos listos para Obsidian, Notion o tu base de conocimiento.
              </p>
            </div>
          </div>
        )}
      </main>
      <footer className="mx-auto max-w-6xl px-6 pb-6 text-sm text-slate-400">Autor: Javier Almeida</footer>

      {/* Modals & Drawers */}
      <ConversionSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        options={options}
        onOptionsChange={handleSaveOptions}
      />

      <SampleFilesModal
        isOpen={isSamplesOpen}
        onClose={() => setIsSamplesOpen(false)}
        onSelectSample={handleLoadSample}
      />

      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelectHistoryItem={(item) => {
          setFiles((prev) => {
            if (prev.some((f) => f.id === item.id)) return prev;
            return [item, ...prev];
          });
          setSelectedFileId(item.id);
        }}
        onClearHistory={handleClearHistory}
      />
    </div>
  );
}
