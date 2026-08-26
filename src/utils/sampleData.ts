export interface SampleDocument {
  id: string;
  name: string;
  category: string;
  size: number;
  type: string;
  extension: string;
  description: string;
  content: string; // fallback converted markdown or sample content
}

export const SAMPLE_DOCUMENTS: SampleDocument[] = [
  {
    id: 'sample-financial-report',
    name: 'Reporte_Financiero_Q3_2026.xlsx',
    category: 'Hojas de cálculo (Excel)',
    size: 48200,
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    extension: 'xlsx',
    description: 'Balance general, desglose de ingresos trimestrales y métricas financieras en tablas.',
    content: `# 📊 Reporte Financiero Consolidado - Q3 2026

**Empresa:** Soluciones Globales S.A.  
**Período:** Julio - Septiembre 2026  
**Moneda:** USD ($)

---

## 1. Resumen Ejecutivo de Desempeño

Durante el tercer trimestre de 2026, los ingresos brutos registraron un crecimiento del **+18.4% interanual**, impulsados principalmente por la expansión de servicios cloud y suscripciones recurrentes de software empresarial.

> [!NOTE]
> El margen EBITDA alcanzó el **28.6%**, superando la meta proyectada de 25.0% para este trimestre.

---

## 2. Desglose de Ingresos por Unidad de Negocio

| Unidad de Negocio | Q3 2025 (USD) | Q3 2026 (USD) | Variación (%) | Participación |
| :--- | :--- | :--- | :--- | :--- |
| **Suscripciones Cloud & SaaS** | $450,000 | $620,000 | +37.7% | 45.2% |
| **Consultoría Estratégica** | $320,000 | $345,000 | +7.8% | 25.1% |
| **Soporte & Licenciamiento** | $210,000 | $230,000 | +9.5% | 16.8% |
| **Desarrollo a Medida** | $190,000 | $177,000 | -6.8% | 12.9% |
| **TOTAL INGRESOS** | **$1,170,000** | **$1,372,000** | **+17.3%** | **100.0%** |

---

## 3. Gastos Operativos y Márgenes

- **Costo de Ventas (COGS):** $412,000 (30.0%)
- **Gastos de Investigación y Desarrollo (R&D):** $240,000 (17.5%)
- **Ventas y Marketing (S&M):** $195,000 (14.2%)
- **Gastos Generales y Administrativos (G&A):** $132,000 (9.6%)
- **Utilidad Neta del Ejercicio:** **$393,000** (Margen Neto: 28.6%)

---

## 4. Próximos Hitos (Q4 2026)

- [x] Cierre de auditoría externa anual
- [x] Negociación de contratos multi-anuales con clientes Enterprise
- [ ] Lanzamiento de módulo de automatización con IA generativa
- [ ] Expansión del equipo de ingeniería en LatAm`,
  },
  {
    id: 'sample-project-proposal',
    name: 'Propuesta_Tecnica_Arquitectura_Cloud.docx',
    category: 'Documento Word (DOCX)',
    size: 65400,
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    extension: 'docx',
    description: 'Documento de especificación de arquitectura distribuida, microservicios y seguridad.',
    content: `# 🚀 Propuesta Técnica: Modernización de Arquitectura Cloud

**Autor:** Equipo de Arquitectura de Software  
**Versión:** 2.4  
**Fecha de Emisión:** 26 de Agosto, 2026  
**Estado:** Aprobado para Implementación

---

## 1. Objetivos del Proyecto

El objetivo principal es migrar la infraestructura monolítica heredada hacia un ecosistema de **microservicios nativos en contenedores**, garantizando una disponibilidad del **99.99%** y tiempos de respuesta inferiores a 120ms.

### Pilares Fundamentales:
1. **Escalabilidad Elástica:** Auto-escalado horizontal basado en métricas de tráfico y latencia.
2. **Seguridad Zero-Trust:** Cifrado mTLS entre servicios y autenticación federada OAuth 2.0 / OpenID Connect.
3. **Observabilidad Integral:** Trazas distribuidas con OpenTelemetry y paneles centralizados.

---

## 2. Diagrama de Flujo de Datos

\`\`\`mermaid
flowchart TD
    Cliente[Clientes Web & Móvil] --> CDN[Cloudflare Edge / CDN]
    CDN --> WAF[Web Application Firewall]
    WAF --> APIGateway[API Gateway / Ingress]
    APIGateway --> AuthSvc[Auth & Token Service]
    APIGateway --> CoreAPI[Core Microservice]
    CoreAPI --> DB[(Base de Datos Distribuida)]
    CoreAPI --> Cache[(Redis Cache Cluster)]
\`\`\`

---

## 3. Requerimientos de Infraestructura

| Componente | Especificación Técnica | Redundancia | Proveedor |
| :--- | :--- | :--- | :--- |
| **API Gateway** | Envoy Proxy con Envoy Gateway | Multi-AZ (3 nodos) | Cloud Native |
| **Orquestación** | Kubernetes v1.31 Managed Cluster | 5 nodos computacionales | GCP / AWS |
| **Capa de Datos** | PostgreSQL 16 con Réplicas Read-Only | Failover automático | Cloud SQL |
| **Cache en Memoria** | Redis 7.2 Cluster Mode | 3 Shards + 3 Replicas | Cloud Memorystore |

---

## 4. Plan de Despliegue y Fases

1. **Fase 1 (Semanas 1-4):** Configuración de VPC segura, pipelines CI/CD y clúster base.
2. **Fase 2 (Semanas 5-8):** Migración de autenticación y lectura de datos.
3. **Fase 3 (Semanas 9-12):** Tráfico canario 10% -> 50% -> 100% y apagado seguro del monolito.`,
  },
  {
    id: 'sample-presentation',
    name: 'Estrategia_Transformacion_Digital_2027.pptx',
    category: 'Presentación PowerPoint (PPTX)',
    size: 112000,
    type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    extension: 'pptx',
    description: 'Diapositivas estratégicas con visión, OKRs y mapa de ruta.',
    content: `# 🎯 Estrategia de Transformación Digital 2027

*Diapositivas extraídas mediante MarkItDown Studio Engine*

---

## Diapositiva 1: Visión General y Propósito

### Hacia una Organización Orientada a Datos e Inteligencia Artificial
- **Misión:** Reducir los tiempos de entrega de valor al cliente final en un **60%**.
- **Enfoque:** Automatización inteligente de flujos de trabajo repetitivos y unificación del ciclo de vida de los datos.

---

## Diapositiva 2: Los 3 Ejes Estratégicos

### 1. Experiencia del Cliente (CX)
- Portal de autoatención interactivo disponible 24/7.
- Personalización de recomendaciones en tiempo real.

### 2. Eficiencia Operativa
- Eliminación de silos manuales en hojas de cálculo.
- Integración de pipelines automatizados de conversión documental (MarkItDown).

### 3. Cultura y Talento
- Capacitación continua en herramientas analíticas y de IA.
- Fomento de la experimentación controlada.

---

## Diapositiva 3: OKRs Clave para 2027

| Objetivo | Resultado Clave (KR) | Responsable | Meta Q4 2027 |
| :--- | :--- | :--- | :--- |
| **Adoptar IA en Operaciones** | Automatizar el 80% del procesamiento de documentos | CTO | 85% completado |
| **Optimizar Costos Cloud** | Reducir el gasto por transacción en un 25% | Head of DevOps | -$0.04 / tx |
| **Satisfacción del Usuario** | Aumentar el Net Promoter Score (NPS) a +65 | VP of Product | NPS 68 |

---

## Diapositiva 4: Conclusiones y Próximos Pasos

> *"La tecnología no es el destino, sino el catalizador que multiplica el potencial de nuestros equipos."*

- **Reunión de kickoff general:** Próximo Lunes 10:00 AM.
- **Canal de comunicación:** #transformacion-2027`,
  },
  {
    id: 'sample-audio-transcription',
    name: 'Reunion_Sprint_Planning_Audio.mp3',
    category: 'Audio / Grabación de Voz',
    size: 245000,
    type: 'audio/mp3',
    extension: 'mp3',
    description: 'Transcripción estructurada con oradores, marcas de tiempo y acuerdos de reunión.',
    content: `# 🎙️ Transcripción de Audio: Sprint Planning 42

**Archivo:** \`Reunion_Sprint_Planning_Audio.mp3\`  
**Duración aproximada:** 14 min 30 s  
**Participantes:** Laura (Scrum Master), Carlos (Tech Lead), Elena (Frontend Dev), Marcos (Backend Dev)

---

## 📌 Resumen Ejecutivo de la Reunión

El equipo revisó la velocidad del sprint anterior (48 puntos de historia logrados) y comprometió **52 puntos** para el Sprint 42. El foco principal será la entrega del conversor de documentos MarkItDown con soporte completo para carga desde explorador local, procesamiento por lotes y exportación en Markdown/ZIP.

---

## 💬 Registro Cronológico de la Conversación

### [00:01 - 02:15] Apertura y Revisión del Tablero
**Laura (Scrum Master):** Buenos días equipo. Hoy vamos a priorizar las historias del módulo de conversión de archivos. Carlos, ¿cómo viene la integración con el parser?

**Carlos (Tech Lead):** Todo listo. El endpoint en Express soporta multipart/form-data con Multer y se conecta fluidamente con el modelo multimodal de Gemini 3.7 Flash para procesar PDFs, Excels y Words preservando tablas exactas.

### [02:16 - 06:40] Interfaz de Usuario y Carga de Archivos Locales
**Elena (Frontend Dev):** Por mi lado en el cliente, armé una zona de carga muy amigable: permite arrastrar y soltar cualquier cantidad de archivos, navegar con el explorador nativo de la máquina, y muestra barras de estado individuales para cada documento.

**Marcos (Backend Dev):** Excelente. Además agregué opciones para que el usuario elija su sabor de Markdown preferido (GitHub Flavored, Obsidian con frontmatter o Notion con callouts).

### [06:41 - 10:30] Exportación y Acciones Rápidas
**Laura (Scrum Master):** ¿Qué opciones de descarga tenemos confirmadas?

**Elena (Frontend Dev):** Descarga individual en \`.md\`, copia rápida al portapapeles con un clic, y descarga masiva de todos los archivos procesados empaquetados en un archivo \`.zip\`.

---

## ✅ Acuerdos y Tareas Asignadas

- [x] **Carlos:** Completar configuración del endpoint de conversión y pruebas de estrés con archivos de 20MB.
- [x] **Elena:** Implementar vista dividida (Editor Markdown + Previsualización HTML renderizada).
- [ ] **Marcos:** Validar soporte para archivos de audio largos y transcripción con oradores.
- [ ] **Laura:** Coordinar demo con usuarios de prueba para el viernes.`,
  },
];
