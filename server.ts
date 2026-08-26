import express from "express";
import path from "path";
import multer from "multer";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 40 * 1024 * 1024 }, // 40MB max
});

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Resilient helper with retry and multi-model fallback chain for high-demand spikes (503/429)
async function generateContentWithFallback(
  ai: GoogleGenAI,
  contents: any,
  models: string[] = ["gemini-3.7-flash", "gemini-flash-latest", "gemini-3.1-flash-lite"],
  config?: any
): Promise<{ text: string; modelUsed: string }> {
  let lastError: any = null;

  for (const model of models) {
    const maxRetries = 2;
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents,
          ...(config ? { config } : {}),
        });

        const text = response.text || "";
        return { text, modelUsed: model };
      } catch (err: any) {
        lastError = err;
        const errMsg = err?.message || JSON.stringify(err);
        const isTransient =
          errMsg.includes("503") ||
          errMsg.includes("UNAVAILABLE") ||
          errMsg.includes("high demand") ||
          errMsg.includes("429") ||
          errMsg.includes("RESOURCE_EXHAUSTED") ||
          errMsg.includes("Overloaded");

        console.warn(`[Gemini Engine] Model '${model}' attempt ${attempt} failed: ${errMsg.slice(0, 150)}`);

        if (isTransient && attempt < maxRetries) {
          // Exponential backoff before retrying same model
          await delay(attempt * 1200);
          continue;
        }

        // If it was transient, break inner loop to try next fallback model
        if (isTransient) {
          break;
        }

        // If it's a non-transient error (e.g. invalid argument), throw immediately
        throw err;
      }
    }
  }

  throw lastError || new Error("No se pudo completar la solicitud con los modelos disponibles debido a alta demanda temporal.");
}

function getMimeType(filename: string, mimetype: string): string {
  const ext = path.extname(filename).toLowerCase();
  const mimeMap: Record<string, string> = {
    ".pdf": "application/pdf",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".doc": "application/msword",
    ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ".xls": "application/vnd.ms-excel",
    ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    ".ppt": "application/vnd.ms-powerpoint",
    ".csv": "text/csv",
    ".tsv": "text/tab-separated-values",
    ".txt": "text/plain",
    ".md": "text/markdown",
    ".markdown": "text/markdown",
    ".json": "application/json",
    ".xml": "application/xml",
    ".html": "text/html",
    ".htm": "text/html",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".gif": "image/gif",
    ".bmp": "image/bmp",
    ".svg": "image/svg+xml",
    ".mp3": "audio/mp3",
    ".wav": "audio/wav",
    ".m4a": "audio/m4a",
    ".ogg": "audio/ogg",
    ".webm": "audio/webm",
  };
  return mimeMap[ext] || mimetype || "application/octet-stream";
}

// Convert plain/structured text locally as a zero-failure fast path or fallback
function convertTextLocally(textContent: string, ext: string): string {
  if (ext === ".csv" || ext === ".tsv") {
    const separator = ext === ".tsv" ? "\t" : ",";
    const lines = textContent.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length > 0) {
      const rows = lines.map((l) =>
        l.split(separator).map((cell) => cell.trim().replace(/^"|"$/g, "").replace(/\|/g, "\\|"))
      );
      const headers = rows[0];
      const headerLine = `| ${headers.join(" | ")} |`;
      const separatorLine = `| ${headers.map(() => "---").join(" | ")} |`;
      const bodyLines = rows.slice(1).map((r) => `| ${r.join(" | ")} |`);
      return [headerLine, separatorLine, ...bodyLines].join("\n");
    }
  } else if (ext === ".json") {
    try {
      const parsed = JSON.parse(textContent);
      return "```json\n" + JSON.stringify(parsed, null, 2) + "\n```";
    } catch {
      return "```json\n" + textContent + "\n```";
    }
  } else if (ext === ".xml" || ext === ".html" || ext === ".htm") {
    return "```html\n" + textContent + "\n```";
  }
  return textContent;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Converter capabilities endpoint
  app.get("/api/capabilities", (req, res) => {
    res.json({
      name: "MarkItDown Converter Engine",
      version: "2.5.0",
      supportedExtensions: [
        { ext: "pdf", category: "Documentos", name: "PDF Document", mime: "application/pdf" },
        { ext: "docx", category: "Office", name: "Word Document", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" },
        { ext: "doc", category: "Office", name: "Legacy Word", mime: "application/msword" },
        { ext: "xlsx", category: "Hojas de cálculo", name: "Excel Spreadsheet", mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" },
        { ext: "xls", category: "Hojas de cálculo", name: "Legacy Excel", mime: "application/vnd.ms-excel" },
        { ext: "pptx", category: "Presentaciones", name: "PowerPoint Presentation", mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation" },
        { ext: "csv", category: "Datos tabulares", name: "CSV / TSV", mime: "text/csv" },
        { ext: "json", category: "Datos estructurados", name: "JSON File", mime: "application/json" },
        { ext: "xml", category: "Datos estructurados", name: "XML File", mime: "application/xml" },
        { ext: "html", category: "Web", name: "HTML Page", mime: "text/html" },
        { ext: "txt", category: "Texto plano", name: "Plain Text", mime: "text/plain" },
        { ext: "png", category: "Imágenes / OCR", name: "PNG Image", mime: "image/png" },
        { ext: "jpg", category: "Imágenes / OCR", name: "JPEG Image", mime: "image/jpeg" },
        { ext: "webp", category: "Imágenes / OCR", name: "WebP Image", mime: "image/webp" },
        { ext: "mp3", category: "Audio / Voz", name: "MP3 Audio", mime: "audio/mp3" },
        { ext: "wav", category: "Audio / Voz", name: "WAV Audio", mime: "audio/wav" },
        { ext: "m4a", category: "Audio / Voz", name: "M4A Voice Memo", mime: "audio/m4a" },
      ],
      aiPowered: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  // Convert uploaded file to Markdown
  app.post("/api/convert", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No se proporcionó ningún archivo para convertir." });
      }

      const file = req.file;
      const originalName = file.originalname;
      const ext = path.extname(originalName).toLowerCase();
      const detectedMime = getMimeType(originalName, file.mimetype);
      
      let options = {
        style: "gfm", // 'gfm' | 'clean' | 'obsidian' | 'notion' | 'academic'
        extractTables: true,
        describeImages: true,
        includeMetadata: true,
        language: "auto",
        customInstructions: "",
      };

      if (req.body.options) {
        try {
          options = { ...options, ...JSON.parse(req.body.options) };
        } catch {
          // ignore parsing error
        }
      }

      const isPlainText = [".txt", ".md", ".markdown", ".csv", ".tsv", ".json", ".xml", ".html", ".htm", ".js", ".ts", ".py", ".css"].includes(ext);
      const isAudio = [".mp3", ".wav", ".m4a", ".ogg", ".webm"].includes(ext);

      const ai = getGeminiClient();

      // If text file and no AI or quick mode requested, handle text formatting directly
      if (isPlainText && (!ai || req.body.fastMode === "true")) {
        const textContent = file.buffer.toString("utf-8");
        const convertedMd = convertTextLocally(textContent, ext);

        const wordCount = convertedMd.split(/\s+/).filter(Boolean).length;
        const charCount = convertedMd.length;

        return res.json({
          success: true,
          fileName: originalName,
          fileSize: file.size,
          mimeType: detectedMime,
          markdown: convertedMd,
          stats: {
            wordCount,
            charCount,
            readingTimeMinutes: Math.max(1, Math.ceil(wordCount / 200)),
            tokenEstimate: Math.ceil(charCount / 4),
          },
          conversionEngine: "Local Fast Converter",
        });
      }

      // Convert using MarkItDown AI Engine (with automatic fallbacks on 503)
      if (!ai) {
        if (isPlainText) {
          const textContent = file.buffer.toString("utf-8");
          const convertedMd = convertTextLocally(textContent, ext);
          return res.json({
            success: true,
            fileName: originalName,
            fileSize: file.size,
            mimeType: detectedMime,
            markdown: convertedMd,
            stats: {
              wordCount: convertedMd.split(/\s+/).filter(Boolean).length,
              charCount: convertedMd.length,
              readingTimeMinutes: 1,
              tokenEstimate: Math.ceil(convertedMd.length / 4),
            },
            conversionEngine: "Standard Text Extraction",
          });
        }
        return res.status(503).json({
          error: "Clave de API de Gemini no detectada. Para convertir archivos binarios complejos (PDF, DOCX, XLSX, PPTX, imágenes y audio), configure GEMINI_API_KEY en los Secretos.",
        });
      }

      // Prepare system prompt tailored to MarkItDown behavior
      let styleGuidance = "";
      switch (options.style) {
        case "obsidian":
          styleGuidance = "Include YAML frontmatter at the top (with title, tags, date, source file name). Use clean Wikilink and Obsidian-compatible syntax.";
          break;
        case "notion":
          styleGuidance = "Structure with clear H1/H2/H3 headers, callout blocks (using `> [!NOTE]`), toggles or structured bullet points suitable for Notion import.";
          break;
        case "academic":
          styleGuidance = "Preserve mathematical equations in LaTeX format ($inline$ or $$block$$), include footnotes (`[^1]`), references and structured citation sections.";
          break;
        case "clean":
          styleGuidance = "Output pure, minimal, standard Markdown without non-standard extensions.";
          break;
        case "gfm":
        default:
          styleGuidance = "Use GitHub Flavored Markdown (GFM) with rich table syntax (`| a | b |`), task lists (`- [x]`), strikethrough (`~~`), and fenced code blocks with language identifiers.";
          break;
      }

      const prompt = `You are MarkItDown Studio, the premier document-to-markdown conversion engine (mirroring Microsoft's MarkItDown utility).
Your job is to convert the attached file ("${originalName}", type: ${detectedMime}) into high-fidelity, beautifully structured Markdown.

Strict Conversion Rules:
1. Target Markdown Style: ${styleGuidance}
2. Tables: ${options.extractTables ? "Preserve all tables, spreadsheets, and tabular data accurately as formatted Markdown tables with proper headers." : "Summarize tabular data into bullet points."}
3. Visuals & Images: ${options.describeImages ? "If the document contains diagrams, charts, photos, or slides, extract their textual content and provide succinct visual descriptions in markdown blockquotes or alt tags." : "Omit non-essential decorative images."}
4. Structure: Maintain the exact logical hierarchy: Headings (H1 #, H2 ##, H3 ###), bullet points, numbered lists, code snippets with appropriate syntax highlighting tags, blockquotes, and bold/italic emphasis.
5. If the file is Audio: Transcribe the audio faithfully with speaker turns (if detected), clear timestamps/sections, and an executive key takeaways summary at the top.
6. If the file is Presentation/Slides (PPTX): Group each slide under a '## Diapositiva [N]: [Slide Title]' header, followed by slide bullet points, speaker notes, and diagram breakdowns.
7. Language: ${options.language === "auto" ? "Keep the natural original language of the document." : `Format and translate/present in ${options.language}.`}
${options.customInstructions ? `Special User Instruction: ${options.customInstructions}` : ""}

DO NOT wrap your entire response inside an outer triple-backtick markdown code block unless the document is itself code. Return the clean Markdown directly so it can be saved to a .md file directly.`;

      const base64Data = file.buffer.toString("base64");

      // Define model fallback chain (prefer specialized transcription for audio if needed)
      const modelChain = isAudio
        ? ["gemini-3.5-transcribe", "gemini-3.7-flash", "gemini-flash-latest", "gemini-3.1-flash-lite"]
        : ["gemini-3.7-flash", "gemini-flash-latest", "gemini-3.1-flash-lite"];

      try {
        const { text: markdownOutputRaw, modelUsed } = await generateContentWithFallback(
          ai,
          [
            {
              inlineData: {
                mimeType: detectedMime,
                data: base64Data,
              },
            },
            {
              text: prompt,
            },
          ],
          modelChain
        );

        let markdownOutput = markdownOutputRaw;

        // Clean leading/trailing markdown fences if the model wrapped the entire response
        if (markdownOutput.startsWith("```markdown\n") && markdownOutput.endsWith("\n```")) {
          markdownOutput = markdownOutput.slice(12, -4).trim();
        } else if (markdownOutput.startsWith("```md\n") && markdownOutput.endsWith("\n```")) {
          markdownOutput = markdownOutput.slice(6, -4).trim();
        } else if (markdownOutput.startsWith("```\n") && markdownOutput.endsWith("\n```")) {
          markdownOutput = markdownOutput.slice(4, -4).trim();
        }

        const wordCount = markdownOutput.split(/\s+/).filter(Boolean).length;
        const charCount = markdownOutput.length;

        res.json({
          success: true,
          fileName: originalName,
          fileSize: file.size,
          mimeType: detectedMime,
          markdown: markdownOutput,
          stats: {
            wordCount,
            charCount,
            readingTimeMinutes: Math.max(1, Math.ceil(wordCount / 200)),
            tokenEstimate: Math.ceil(charCount / 4),
          },
          conversionEngine: `MarkItDown Engine (${modelUsed})`,
        });
      } catch (geminiError: any) {
        // If it's a plain text/csv/json file, fallback to local converter on failure
        if (isPlainText) {
          console.warn("AI generation failed for plain text file, falling back to local converter:", geminiError);
          const textContent = file.buffer.toString("utf-8");
          const convertedMd = convertTextLocally(textContent, ext);
          const wordCount = convertedMd.split(/\s+/).filter(Boolean).length;
          const charCount = convertedMd.length;

          return res.json({
            success: true,
            fileName: originalName,
            fileSize: file.size,
            mimeType: detectedMime,
            markdown: convertedMd,
            stats: {
              wordCount,
              charCount,
              readingTimeMinutes: Math.max(1, Math.ceil(wordCount / 200)),
              tokenEstimate: Math.ceil(charCount / 4),
            },
            conversionEngine: "Local Fallback Converter",
          });
        }
        throw geminiError;
      }
    } catch (error: any) {
      console.error("Conversion error:", error);
      const is503 = error?.message?.includes("503") || error?.message?.includes("UNAVAILABLE") || error?.message?.includes("high demand");
      const clientMessage = is503
        ? "Los servidores de IA están experimentando alta demanda temporal. Por favor pulsa 'Reintentar' en unos instantes."
        : error.message || "Ocurrió un error al procesar y convertir el archivo.";

      res.status(500).json({
        error: clientMessage,
      });
    }
  });

  // Action endpoint for markdown modifications (Summarize, Polish, Translate, Format Tables, Extract Code)
  app.post("/api/ai-action", async (req, res) => {
    try {
      const { markdown, action, targetLanguage } = req.body;
      if (!markdown) {
        return res.status(400).json({ error: "Se requiere contenido Markdown." });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({ error: "GEMINI_API_KEY no disponible." });
      }

      let prompt = "";
      switch (action) {
        case "summarize":
          prompt = `Genera un resumen ejecutivo bien estructurado en Markdown con puntos clave y conclusiones principales del siguiente documento:\n\n${markdown}`;
          break;
        case "polish":
          prompt = `Mejora la legibilidad, ortografía y consistencia de encabezados y listas del siguiente texto Markdown sin alterar los datos esenciales ni fórmulas:\n\n${markdown}`;
          break;
        case "translate":
          prompt = `Traduce el siguiente documento Markdown a ${targetLanguage || "Español"} manteniendo exactamente intacta la estructura de tablas, código, enlaces y formato Markdown:\n\n${markdown}`;
          break;
        case "extract-tables":
          prompt = `Extrae únicamente todas las tablas y datos cuantitativos del siguiente documento en formato de tablas Markdown perfectamente alineadas:\n\n${markdown}`;
          break;
        case "generate-toc":
          prompt = `Genera una tabla de contenido (Table of Contents) detallada con enlaces de anclaje para el siguiente documento Markdown y colócala al inicio:\n\n${markdown}`;
          break;
        default:
          prompt = `Revisa y optimiza el siguiente documento Markdown:\n\n${markdown}`;
      }

      const { text: resultTextRaw } = await generateContentWithFallback(
        ai,
        prompt,
        ["gemini-3.7-flash", "gemini-flash-latest", "gemini-3.1-flash-lite"]
      );

      let resultText = resultTextRaw;
      if (resultText.startsWith("```markdown\n") && resultText.endsWith("\n```")) {
        resultText = resultText.slice(12, -4).trim();
      }

      res.json({ success: true, result: resultText });
    } catch (error: any) {
      console.error("AI action error:", error);
      const is503 = error?.message?.includes("503") || error?.message?.includes("UNAVAILABLE") || error?.message?.includes("high demand");
      const clientMessage = is503
        ? "El modelo de IA está experimentando alta demanda momentánea. Por favor, reintenta en unos segundos."
        : error.message || "Error al procesar la acción de IA.";
      res.status(500).json({ error: clientMessage });
    }
  });

  // Vite middleware for development or static serving for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`MarkItDown Studio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});

