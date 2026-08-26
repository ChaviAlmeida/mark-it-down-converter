export type MarkdownFlavor = 'gfm' | 'clean' | 'obsidian' | 'notion' | 'academic';

export interface ConversionOptions {
  style: MarkdownFlavor;
  extractTables: boolean;
  describeImages: boolean;
  includeMetadata: boolean;
  language: string; // 'auto' | 'es' | 'en' | 'pt' | 'fr'
  customInstructions: string;
}

export interface ConversionStats {
  wordCount: number;
  charCount: number;
  readingTimeMinutes: number;
  tokenEstimate: number;
}

export type FileStatus = 'queued' | 'converting' | 'completed' | 'error';

export interface ConvertedFileItem {
  id: string;
  name: string;
  size: number;
  type: string;
  extension: string;
  status: FileStatus;
  progress: number;
  originalFile?: File;
  markdown?: string;
  stats?: ConversionStats;
  error?: string;
  engine?: string;
  timestamp: number;
  optionsSnapshot: ConversionOptions;
}

export interface FormatCategory {
  category: string;
  extensions: string[];
  iconName: string;
  color: string;
}

export type AIAction = 'summarize' | 'polish' | 'translate' | 'extract-tables' | 'generate-toc';
