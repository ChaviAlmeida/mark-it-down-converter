import React from 'react';
import { X, Settings2, Sparkles, Check, FileCode, Sliders, Globe } from 'lucide-react';
import { ConversionOptions, MarkdownFlavor } from '../types';

interface ConversionSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  options: ConversionOptions;
  onOptionsChange: (newOptions: ConversionOptions) => void;
}

export const ConversionSettingsModal: React.FC<ConversionSettingsModalProps> = ({
  isOpen,
  onClose,
  options,
  onOptionsChange,
}) => {
  if (!isOpen) return null;

  const flavors: Array<{ id: MarkdownFlavor; name: string; desc: string; tag: string }> = [
    {
      id: 'gfm',
      name: 'GitHub Flavored (GFM)',
      desc: 'Tablas ricas (| a | b |), listas de tareas (- [x]), resaltado de sintaxis y tachado.',
      tag: 'Recomendado',
    },
    {
      id: 'obsidian',
      name: 'Obsidian Notes',
      desc: 'Incluye encabezado YAML Frontmatter con metadatos (título, fecha, tags) y enlaces limpios.',
      tag: 'PKM / Notas',
    },
    {
      id: 'notion',
      name: 'Notion Compatible',
      desc: 'Estructura en bloques jerárquicos con callouts (> [!NOTE]) ideales para importar en Notion.',
      tag: 'Productividad',
    },
    {
      id: 'academic',
      name: 'Académico (LaTeX / Math)',
      desc: 'Preserva fórmulas matemáticas ($inline$ y $$block$$), notas al pie ([^1]) y referencias.',
      tag: 'Papers / Docs',
    },
    {
      id: 'clean',
      name: 'Estándar Limpio',
      desc: 'Markdown estándar y ligero sin extensiones propietarias.',
      tag: 'Universal',
    },
  ];

  const languages = [
    { code: 'auto', label: 'Conservar idioma original del archivo' },
    { code: 'es', label: 'Español' },
    { code: 'en', label: 'English' },
    { code: 'pt', label: 'Português' },
    { code: 'fr', label: 'Français' },
  ];

  const updateField = <K extends keyof ConversionOptions>(key: K, value: ConversionOptions[K]) => {
    onOptionsChange({
      ...options,
      [key]: value,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-750 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-cyan-950/80 border border-cyan-800/60 text-cyan-400">
              <Settings2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-100">Ajustes del Conversor MarkItDown</h3>
              <p className="mt-1 text-xs text-slate-400">Estos ajustes se aplican a imágenes y audio procesados con Gemini. Los PDF con texto se extraen localmente.</p>
              <p className="text-xs text-slate-400">Personaliza el estilo de salida y las reglas de extracción</p>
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
        <div className="p-6 overflow-y-auto space-y-6 text-sm text-slate-200">
          {/* Flavor Selection */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Estilo / Sabor de Markdown
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {flavors.map((flavor) => {
                const isSelected = options.style === flavor.id;
                return (
                  <button
                    key={flavor.id}
                    onClick={() => updateField('style', flavor.id)}
                    className={`text-left p-3 rounded-xl border transition-all relative ${
                      isSelected
                        ? 'bg-cyan-950/40 border-cyan-500/80 shadow-md shadow-cyan-900/20'
                        : 'bg-slate-800/40 border-slate-750 hover:bg-slate-800/80 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-slate-100 text-xs sm:text-sm">{flavor.name}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                          isSelected
                            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                            : 'bg-slate-800 text-slate-400 border border-slate-700'
                        }`}
                      >
                        {flavor.tag}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{flavor.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Toggle Switches */}
          <div className="space-y-3 pt-2 border-t border-slate-800">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Opciones de Extracción Avanzada
            </label>

            {/* Tables toggle */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-850/60 border border-slate-800">
              <div>
                <span className="font-medium text-slate-200 text-xs sm:text-sm block">Extraer Tablas y Hojas de Cálculo</span>
                <span className="text-xs text-slate-400">
                  Solicita tablas estructuradas cuando el formato y el motor de conversión lo permitan. En PDF revisa siempre filas y columnas contra el original.
                </span>
              </div>
              <input
                type="checkbox"
                checked={options.extractTables}
                onChange={(e) => updateField('extractTables', e.target.checked)}
                className="w-4 h-4 rounded text-cyan-500 bg-slate-800 border-slate-700 focus:ring-cyan-500 focus:ring-offset-slate-900 cursor-pointer"
              />
            </div>

            {/* Images description toggle */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-850/60 border border-slate-800">
              <div>
                <span className="font-medium text-slate-200 text-xs sm:text-sm block">Describir Diagramas e Imágenes</span>
                <span className="text-xs text-slate-400">
                  Aplica OCR e interpretación visual para extraer texto de capturas, diapositivas y gráficos.
                </span>
              </div>
              <input
                type="checkbox"
                checked={options.describeImages}
                onChange={(e) => updateField('describeImages', e.target.checked)}
                className="w-4 h-4 rounded text-cyan-500 bg-slate-800 border-slate-700 focus:ring-cyan-500 focus:ring-offset-slate-900 cursor-pointer"
              />
            </div>
          </div>

          {/* Language selection */}
          <div className="pt-2 border-t border-slate-800">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center space-x-1.5">
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              <span>Idioma de Salida</span>
            </label>
            <select
              value={options.language}
              onChange={(e) => updateField('language', e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              {languages.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          {/* Custom Instructions */}
          <div className="pt-2 border-t border-slate-800">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center space-x-1.5">
              <Sliders className="w-3.5 h-3.5 text-indigo-400" />
              <span>Instrucciones Especiales de Formateo (Opcional)</span>
            </label>
            <textarea
              rows={2}
              value={options.customInstructions}
              onChange={(e) => updateField('customInstructions', e.target.value)}
              placeholder="Ej: Destacar todas las fechas en negrita, agrupar diapositivas con subtítulos en H3, etc."
              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-cyan-500 placeholder:text-slate-500"
            />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/90 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-medium text-xs sm:text-sm transition-colors shadow-md shadow-cyan-600/20"
          >
            Guardar y Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
