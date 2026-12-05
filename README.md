# Vinisite — Puesto de Discos de Vinilo

Aplicación web con estética **pop/vintage** enfocada en la exploración de discos de vinilo, consulta de catálogo local y búsqueda en vivo mediante API externa, visualización de detalles y registro de apartados con historial persistente en el navegador.

---

## Descripción general de la aplicación

**Vinisite** simula el funcionamiento de un puesto o tienda especializada en discos de vinilo (`LP`, `EP` y `Edición Especial`). Está estructurada en **4 pantallas principales** con navegación interna fluida:

1. **Inicio / Dashboard:** Muestra indicadores generales (títulos en el catálogo, unidades disponibles en stock y apartados registrados), accesos rápidos y lanzamientos destacados.
2. **Catálogo y Búsqueda:** Permite buscar discos por texto, filtrar por género y formato, consultar álbumes en vivo desde una API externa y volver al catálogo local cuando se requiera.
3. **Detalle del Vinilo y Apartado:** Presenta la ficha completa del disco seleccionado (artista, año, género, formato, precio, stock y notas) junto con un formulario funcional que calcula el total estimado, valida datos y stock disponible, descuenta existencias y guarda el apartado.
4. **Historial de Apartados:** Lista los apartados registrados durante el uso de la aplicación y permite restaurar los datos iniciales de demostración.

---

## Problema o necesidad que resuelve

En muchos puestos o tiendas independientes de discos de vinilo, el catálogo, la consulta rápida de disponibilidad y el registro de apartados se manejan de forma dispersa o manual. **Vinisite** centraliza estas acciones en una interfaz visual clara e inmediata, permitiendo revisar existencias, consultar nuevos títulos y registrar apartados sin perder el control del inventario ni del historial durante la sesión.

---

## Integrantes del equipo y rol de cada uno

El proyecto se desarrolló de manera **individual** (con autorización previa del docente), asumiendo todos los roles definidos para el trabajo:

* **[Tu Nombre Completo]** — **Líder técnico / repositorio, Frontend / pantallas, Funcionalidad / lógica y UI / README / evidencias:** Configuración del repositorio `Vinisite`, estructura modular del código, diseño visual pop/vintage y responsivo, navegación entre vistas, filtros, formulario de apartados, consumo de API con respaldo local, documentación (`README.md`, diagrama, PDF), despliegue y video de evidencia.

---

## Tecnologías utilizadas

* **HTML5:** Estructura semántica de las cuatro vistas, navegación, formularios y pie de página.
* **CSS3:** Diseño visual pop/vintage con variables CSS (`:root`), bordes definidos, sombras sólidas, diseño responsivo (`Grid` y `Flexbox`) y tipografías de Google Fonts (`Archivo Black` y `Space Grotesk`).
* **JavaScript (ES6+):** Manejo de estado, renderizado dinámico de vistas, búsqueda, filtros, validación de formularios, persistencia en `localStorage` y consulta asíncrona a API externa.
* **iTunes Search API:** Fuente externa de consulta de álbumes en vivo con respaldo al catálogo local del puesto.
* **Git y GitHub:** Control de versiones y alojamiento del código fuente.
* **Vercel:** Plataforma de despliegue web para publicación en línea.

---

## Herramienta o herramientas de IA utilizadas

* **Asistente de Inteligencia Artificial (Gemini):** Apoyo en la planeación de la estructura del proyecto, diseño del código base, resolución de errores técnicos (como bloqueos por `origin 'null'` al abrir archivos en local y manejo de respaldo ante fallos de red), redacción de documentación y organización de evidencias.

---

## Prompts principales utilizados o resumen de cómo se usó la IA

La IA se utilizó como apoyo técnico iterativo para construir, depurar y documentar el proyecto, manteniendo la revisión y comprensión del código en cada etapa:

* Definición de un tema válido y distinto a entrenamiento/fitness (**Vinisite**, puesto de vinilos) y planeación de sus 4 pantallas.
* Generación de la estructura modular (`index.html`, `css/styles.css`, `js/data.js`, `js/app.js`) con estética pop/vintage y pie de página obligatorio.
* Integración de búsqueda en vivo mediante API externa y manejo de respaldo local cuando ocurre un error de conexión o bloqueo CORS en entorno local.
* Organización de commits progresivos para el repositorio de GitHub y redacción de documentación técnica.

---

## Funcionalidades principales

* **Panel de resumen (Dashboard):** Contadores dinámicos de títulos, stock total y apartados, además de discos destacados.
* **Búsqueda y filtrado múltiple:** Filtrado por texto (título o artista), género y formato (`LP`, `EP`, `Edición Especial`).
* **Consulta externa en vivo con respaldo:** Botón para buscar álbumes en tiempo real desde la API externa, mostrando portadas cuando están disponibles y conservando el catálogo local si falla la conexión.
* **Formulario funcional de apartado:** Validación de campos obligatorios y cantidad contra el stock disponible, cálculo automático del total y actualización inmediata del inventario y del historial.
* **Persistencia local:** Almacenamiento de cambios de inventario e historial en `localStorage`, con opción de restaurar datos iniciales.

---

## Enlace a la página donde esta desplegado el proyecto

https://vinisite-kappa.vercel.app/

## Estructura del proyecto

```text
Vinisite/
├── index.html          # Estructura de las 4 pantallas, formulario y pie de página
├── css/
│   └── styles.css      # Estilos pop/vintage, cuadrículas y reglas responsivas
├── js/
│   ├── data.js         # Catálogo inicial de vinilos y apartados de ejemplo
│   └── app.js          # Navegación, filtros, API, formulario, historial y localStorage
└── README.md           # Documentación técnica del proyecto




