# MarkItDown Studio

Convertidor de documentos a Markdown de **Javier Almeida**.

- **Conversión local sin API key:** Word `.docx`, Excel `.xlsx`, CSV, TSV y archivos de texto. La exportación de Excel representa los valores disponibles. Las fórmulas sin resultado guardado se marcan para revisión.
- **Conversión con Gemini:** PDF, imágenes PNG/JPEG/WebP y audio. Estos archivos se envían a Gemini y requieren una clave configurada en el servidor. Revisa especialmente cifras, tablas y texto extraído de escaneos.
- **Formatos antiguos:** guarda Word `.doc` y Excel `.xls` como `.docx` y `.xlsx`. Exporta las presentaciones como PDF.

## Ejecutar localmente

Desde la carpeta del proyecto, con Node.js 22 o posterior:

```bash
npm ci
npm run dev
```

Abre [http://127.0.0.1:3000](http://127.0.0.1:3000). Para utilizar Gemini, copia `.env.example` como `.env` y configura `GEMINI_API_KEY`. Para probar el servidor compilado, ejecuta `npm run build` y `npm start`.

Markdown facilita seleccionar y reutilizar fragmentos. El archivo convertido es una representación del contenido, por lo que conviene conservar el original para revisar fórmulas, imágenes y formato.
