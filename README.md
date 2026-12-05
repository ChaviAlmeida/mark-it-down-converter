# MarkItDown Studio

Convertidor de documentos a Markdown de **Javier Almeida**.

## Descargar para el escritorio

Los paquetes se publican en [Versiones de GitHub](https://github.com/ChaviAlmeida/mark-it-down-converter/releases/latest).

- **Windows x64:** abre el `.exe` portátil o extrae el ZIP completo y abre `MarkItDown Studio.exe`.
- **macOS:** extrae el ZIP correspondiente a Apple Silicon (`arm64`) o Intel (`x64`) y abre `MarkItDown Studio.app`. Los paquetes se distribuyen sin firma de Developer ID ni notarización.
- **Linux x64:** descarga el AppImage o el paquete `.deb`.

El menú **MarkItDown Studio → Abrir configuración de Gemini** muestra la carpeta que contiene el archivo `.env`. Para imágenes y audio, guarda tu propia clave en ese archivo y vuelve a abrir la aplicación. Los PDF con texto seleccionable, Word, Excel y CSV funcionan sin clave.

- **Conversión local sin API key:** PDF con texto seleccionable, Word `.docx`, Excel `.xlsx`, CSV, TSV y archivos de texto. La extracción de PDF no reconoce imágenes ni garantiza conservar tablas, columnas o formato; revisa el original. Las páginas sin texto se señalan y un PDF solo escaneado necesita OCR externo. En Excel, las fórmulas sin resultado guardado se marcan para revisión.
- **Conversión con Gemini:** imágenes PNG/JPEG/WebP y audio. Estos archivos se envían a Gemini y requieren una clave configurada en el servidor.
- **Formatos antiguos:** guarda Word `.doc` y Excel `.xls` como `.docx` y `.xlsx`. Exporta las presentaciones como PDF.

## Ejecutar localmente

Desde la carpeta del proyecto, con Node.js 22 o posterior:

```bash
npm ci
npm run dev
```

Abre [http://127.0.0.1:3000](http://127.0.0.1:3000). Para utilizar Gemini, copia `.env.example` como `.env` y configura `GEMINI_API_KEY`. Para probar el servidor compilado, ejecuta `npm run build` y `npm start`.

Markdown facilita seleccionar y reutilizar fragmentos. El archivo convertido es una representación del contenido, por lo que conviene conservar el original para revisar fórmulas, imágenes y formato.
