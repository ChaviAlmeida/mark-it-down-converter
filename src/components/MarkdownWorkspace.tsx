import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Copy,
  Check,
  Download,
  FileCode,
  Eye,
  Columns2,
  ListTree,
  Sparkles,
  Search,
  Wand2,
  Table as TableIcon,
  Languages,
  BookOpen,
  FileText,
  Clock,
  Hash,
  Share2,
  Maximize2,
  Minimize2,
  Loader2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ConvertedFileItem, AIAction } from '../types';
import { downloadMarkdownFile, downloadHtmlFile, extractDocumentOutline } from '../utils/fileHelpers';

interface MarkdownWorkspaceProps {
  file: ConvertedFileItem;
  onUpdateMarkdown: (id: string, newMarkdown: string) => void;
  onPerformAIAction: (action: AIAction, targetLang?: string) => Promise<void>;
  isAIActionLoading: boolean;
}

type ViewMode = 'rendered' | 'editor' | 'split' | 'outline';

export const MarkdownWorkspace: React.FC<MarkdownWorkspaceProps> = ({
  file,
  onUpdateMarkdown,
  onPerformAIAction,
  isAIActionLoading,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('rendered');
  const [copied, setCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isTranslateOpen, setIsTranslateOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const markdownContent = file.markdown || '';
  const outline = extractDocumentOutline(markdownContent);

  const handleCopy = () => {
    if (!markdownContent) return;
    navigator.clipboard.writeText(markdownContent);
    setCopied(true);
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.8 },
    });
    setTimeout(() => setCopied(false), 2500);
  };

  const handleScrollToHeading = (id: string) => {
    setViewMode('rendered');
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  return (
    <div
      id="markdown-workspace-card"
      className={`bg-slate-900 border border-slate-850 rounded-2xl flex flex-col shadow-2xl transition-all ${
        isFullscreen ? 'fixed inset-4 z-50 overflow-hidden' : 'w-full min-h-[550px]'
      }`}
    >
      {/* Workspace Top Toolbar */}
      <div className="p-4 border-b border-slate-800 bg-slate-900/95 flex flex-wrap items-center justify-between gap-3">
        {/* Document Info */}
        <div className="flex items-center space-x-3 min-w-0">
          <div className="p-2 rounded-xl bg-cyan-950/80 border border-cyan-800/60 text-cyan-400">
            <FileCode className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-sm sm:text-base font-bold text-slate-100 truncate max-w-md">
                {file.name}
              </h2>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-slate-800 text-cyan-400 border border-slate-750">
                {file.optionsSnapshot.style.toUpperCase()}
              </span>
            </div>
            <div className="flex items-center space-x-3 text-xs text-slate-400 mt-0.5">
              <span className="flex items-center space-x-1">
                <Hash className="w-3 h-3 text-slate-500" />
                <span>{file.stats?.wordCount.toLocaleString()} palabras</span>
              </span>
              <span>•</span>
              <span className="flex items-center space-x-1">
                <Clock className="w-3 h-3 text-slate-500" />
                <span>{file.stats?.readingTimeMinutes} min lectura</span>
              </span>
              <span>•</span>
              <span className="text-slate-500">
                {file.engine || 'MarkItDown Engine'}
              </span>
            </div>
          </div>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center bg-slate-800/80 p-1 rounded-xl border border-slate-750 text-xs">
          <button
            onClick={() => setViewMode('rendered')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-medium transition-all ${
              viewMode === 'rendered'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-750'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Renderizado</span>
          </button>

          <button
            onClick={() => setViewMode('editor')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-medium transition-all ${
              viewMode === 'editor'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-750'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Editor Markdown</span>
          </button>

          <button
            onClick={() => setViewMode('split')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-medium transition-all ${
              viewMode === 'split'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-750'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Dividida</span>
          </button>

          <button
            onClick={() => setViewMode('outline')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-medium transition-all ${
              viewMode === 'outline'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-750'
            }`}
          >
            <ListTree className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Esquema ({outline.length})</span>
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2">
          {/* Copy Button */}
          <button
            id="btn-copy-markdown"
            onClick={handleCopy}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              copied
                ? 'bg-emerald-600 text-white'
                : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-md shadow-cyan-600/20'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>¡Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copiar</span>
              </>
            )}
          </button>

          {/* Download MD */}
          <button
            id="btn-download-single-md"
            onClick={() => downloadMarkdownFile(file.name, markdownContent)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 text-xs font-medium transition-colors"
            title="Descargar archivo .md"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden md:inline">Descargar .md</span>
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
            title={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* AI Enhancements Bar */}
      <div className="px-4 py-2 bg-slate-850/70 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center space-x-2">
          <span className="text-[11px] font-semibold text-cyan-400 flex items-center space-x-1 uppercase tracking-wider">
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>Herramientas IA:</span>
          </span>

          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => onPerformAIAction('summarize')}
              disabled={isAIActionLoading}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-750 transition-colors flex items-center space-x-1 disabled:opacity-50"
            >
              <BookOpen className="w-3 h-3 text-blue-400" />
              <span>Resumen Ejecutivo</span>
            </button>

            <button
              onClick={() => onPerformAIAction('polish')}
              disabled={isAIActionLoading}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-750 transition-colors flex items-center space-x-1 disabled:opacity-50"
            >
              <Wand2 className="w-3 h-3 text-indigo-400" />
              <span>Pulir Formato</span>
            </button>

            <button
              onClick={() => onPerformAIAction('extract-tables')}
              disabled={isAIActionLoading}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-750 transition-colors flex items-center space-x-1 disabled:opacity-50"
            >
              <TableIcon className="w-3 h-3 text-emerald-400" />
              <span>Extraer Solo Tablas</span>
            </button>

            <button
              onClick={() => onPerformAIAction('generate-toc')}
              disabled={isAIActionLoading}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-750 transition-colors flex items-center space-x-1 disabled:opacity-50"
            >
              <ListTree className="w-3 h-3 text-amber-400" />
              <span>Insertar Índice (TOC)</span>
            </button>

            {/* Translate dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsTranslateOpen(!isTranslateOpen)}
                disabled={isAIActionLoading}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-750 transition-colors flex items-center space-x-1 disabled:opacity-50"
              >
                <Languages className="w-3 h-3 text-purple-400" />
                <span>Traducir</span>
              </button>

              {isTranslateOpen && (
                <div className="absolute top-full mt-1 left-0 z-40 bg-slate-900 border border-slate-750 rounded-xl shadow-xl p-1.5 min-w-[140px] space-y-1">
                  {['Español', 'English', 'Português', 'Français', 'Deutsch'].map((lang) => (
                    <button
                      key={lang}
                      onClick={() => {
                        setIsTranslateOpen(false);
                        onPerformAIAction('translate', lang);
                      }}
                      className="w-full text-left px-2.5 py-1 rounded-lg hover:bg-slate-800 text-slate-200 text-xs transition-colors"
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {isAIActionLoading && (
          <div className="flex items-center space-x-1.5 text-cyan-400 font-medium animate-pulse">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Procesando transformación con MarkItDown Engine...</span>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-4 sm:p-6 overflow-y-auto max-h-[calc(100vh-280px)]">
        {/* Rendered HTML View */}
        {viewMode === 'rendered' && (
          <div className="markdown-body max-w-4xl mx-auto text-slate-200 leading-relaxed space-y-4">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h1: ({ children }) => (
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white border-b border-slate-800 pb-3 mt-6 mb-4 tracking-tight">
                    {children}
                  </h1>
                ),
                h2: ({ children }) => (
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-100 border-b border-slate-800/60 pb-2 mt-6 mb-3 tracking-tight">
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 className="text-lg font-bold text-slate-200 mt-5 mb-2">{children}</h3>
                ),
                p: ({ children }) => (
                  <p className="text-slate-300 text-sm sm:text-base leading-relaxed my-2.5">
                    {children}
                  </p>
                ),
                ul: ({ children }) => (
                  <ul className="list-disc list-inside space-y-1.5 text-slate-300 text-sm sm:text-base pl-2 my-2">
                    {children}
                  </ul>
                ),
                ol: ({ children }) => (
                  <ol className="list-decimal list-inside space-y-1.5 text-slate-300 text-sm sm:text-base pl-2 my-2">
                    {children}
                  </ol>
                ),
                blockquote: ({ children }) => (
                  <blockquote className="border-l-4 border-cyan-500 bg-cyan-950/20 px-4 py-2.5 rounded-r-xl my-3 text-cyan-200 text-sm italic">
                    {children}
                  </blockquote>
                ),
                table: ({ children }) => (
                  <div className="overflow-x-auto my-4 rounded-xl border border-slate-800 bg-slate-900/60 shadow-inner">
                    <table className="min-w-full divide-y divide-slate-800 text-xs sm:text-sm">
                      {children}
                    </table>
                  </div>
                ),
                thead: ({ children }) => (
                  <thead className="bg-slate-800/80 text-slate-200 font-semibold">{children}</thead>
                ),
                tbody: ({ children }) => (
                  <tbody className="divide-y divide-slate-800/60">{children}</tbody>
                ),
                tr: ({ children }) => (
                  <tr className="hover:bg-slate-800/30 transition-colors">{children}</tr>
                ),
                th: ({ children }) => (
                  <th className="px-4 py-3 text-left font-bold text-slate-100 tracking-wider">
                    {children}
                  </th>
                ),
                td: ({ children }) => (
                  <td className="px-4 py-2.5 text-slate-300">{children}</td>
                ),
                code: ({ className, children }) => {
                  const isInline = !className;
                  return isInline ? (
                    <code className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 font-mono text-xs border border-slate-750">
                      {children}
                    </code>
                  ) : (
                    <div className="relative group my-3">
                      <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 font-mono text-xs sm:text-sm overflow-x-auto">
                        <code>{children}</code>
                      </pre>
                    </div>
                  );
                },
                hr: () => <hr className="border-slate-800 my-6" />,
              }}
            >
              {markdownContent}
            </ReactMarkdown>
          </div>
        )}

        {/* Raw Editor View */}
        {viewMode === 'editor' && (
          <div className="h-full flex flex-col">
            <textarea
              id="raw-markdown-editor"
              value={markdownContent}
              onChange={(e) => onUpdateMarkdown(file.id, e.target.value)}
              className="w-full h-[520px] bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs sm:text-sm text-cyan-300 leading-relaxed focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 resize-y"
              placeholder="El contenido Markdown aparecerá aquí..."
            />
          </div>
        )}

        {/* Split View */}
        {viewMode === 'split' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-full">
            <div className="flex flex-col">
              <div className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider flex items-center justify-between">
                <span>Editor Markdown en Vivo</span>
                <span className="text-[10px] text-slate-500">Editable</span>
              </div>
              <textarea
                value={markdownContent}
                onChange={(e) => onUpdateMarkdown(file.id, e.target.value)}
                className="w-full h-[500px] bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs sm:text-sm text-cyan-300 leading-relaxed focus:outline-none focus:border-cyan-500 resize-none"
              />
            </div>

            <div className="flex flex-col">
              <div className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">
                Previsualización Renderizada
              </div>
              <div className="h-[500px] overflow-y-auto p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-slate-200">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {markdownContent}
                </ReactMarkdown>
              </div>
            </div>
          </div>
        )}

        {/* Outline View */}
        {viewMode === 'outline' && (
          <div className="max-w-2xl mx-auto space-y-4">
            <div className="flex items-center space-x-2 pb-3 border-b border-slate-800">
              <ListTree className="w-5 h-5 text-cyan-400" />
              <div>
                <h3 className="text-sm font-bold text-slate-100">Esquema Jerárquico del Documento</h3>
                <p className="text-xs text-slate-400">
                  {outline.length} encabezados detectados en la estructura
                </p>
              </div>
            </div>

            {outline.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-6 text-center">
                No se detectaron encabezados (H1-H4) en este documento.
              </p>
            ) : (
              <div className="space-y-1.5">
                {outline.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleScrollToHeading(item.id)}
                    style={{ paddingLeft: `${(item.level - 1) * 20 + 12}px` }}
                    className="w-full text-left py-2 pr-3 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-cyan-300 text-xs sm:text-sm transition-colors flex items-center space-x-2 group border border-transparent hover:border-slate-750"
                  >
                    <span className="text-[10px] font-mono text-slate-500 group-hover:text-cyan-400">
                      {'#'.repeat(item.level)}
                    </span>
                    <span className="font-medium truncate">{item.text}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
