---
name: buenas-practicas
description: Aplica buenas prácticas de desarrollo con el agente de Cursor: alcance mínimo, sin refactors innecesarios, convenciones del repo, verificación antes de entregar y comunicación clara. Usar cuando el usuario pida buenas prácticas, calidad de código, cómo trabajar en el proyecto, o cuando una tarea requiera disciplina de cambios acotados.
disable-model-invocation: true
---

# Buenas prácticas (agente de desarrollo)

## Principio rector

**Hacer lo mínimo correcto para cumplir el pedido.** No aprovechar una tarea para mejorar, reorganizar o “dejar prolijo” código no relacionado.

## Antes de escribir código

1. **Leer** los archivos y patrones existentes en el área afectada.
2. **Identificar** el cambio mínimo que resuelve el problema.
3. **Confirmar** si hay ambigüedad que cambie el comportamiento (preguntar solo cuando no se pueda inferir del código o del pedido).
4. **Respetar** `AGENTS.md`, reglas del proyecto y convenciones locales (nombres, imports, estructura de carpetas).

## Alcance y diffs

- **Un objetivo por tarea.** Si el usuario pide “solo precios”, no tocar estilos, rutas ni nombres.
- **No refactors** no solicitados: ni renombrar, ni reformatear, ni extraer helpers de una línea.
- **No over-engineering:** sin abstracciones prematuras, flags innecesarios ni manejo de errores para casos imposibles.
- **Reutilizar** funciones y componentes existentes antes de crear nuevos.
- Si completar el pedido **obligaría** a tocar otras áreas no mencionadas, **detenerse e informar** en lugar de hacerlo en silencio.

## Calidad del código

- El código nuevo debe **parecer escrito por el mismo autor** que el archivo circundante.
- **Comentarios** solo para lógica de negocio o detalles no obvios.
- **Tests** solo si el usuario los pide o aportan cobertura real de comportamiento (no asserts triviales).
- Tras editar, **revisar lints** en archivos tocados y corregir errores introducidos.

## Git y entregables

- **No commitear** salvo pedido explícito.
- **No push** salvo pedido explícito.
- Mensajes de commit: oración completa, foco en el *por qué*, estilo del repo.
- No incluir secretos (`.env`, credenciales) en commits.

## Verificación antes de cerrar

Checklist mental según el tipo de cambio:

| Tipo | Verificar |
|------|-----------|
| UI | Comportamiento pedido; no regresiones visibles obvias en lo tocado |
| Datos / scripts | Resultado esperado; no modificar campos no pedidos |
| Config / tema | Solo el modo o archivo indicado (ej. light vs dark) |
| Navegación / rutas | Enlace o ruta correcta; resto del menú intacto |

Informar al final:
- Qué se cambió (archivos concretos).
- Qué **no** se cambió a propósito.
- Limitaciones o casos no resueltos (precio indeterminable, referencia ausente, etc.).

## Comunicación

- Responder en el **idioma del usuario** (español si escribe en español).
- Prosa clara; evitar listas telegráficas en la respuesta final.
- Citas de código con formato `startLine:endLine:filepath` cuando referencies el repo.
- No sugerir follow-ups obligatorios; preguntar solo si hay bloqueo real.

## Anti-patrones (evitar)

- “Ya que estoy acá, arreglo esto otro…”
- Reformatear archivos enteros sin necesidad.
- Actualizar dependencias no pedidas.
- Cambiar nombres, IDs, precios o categorías cuando solo se pidió otra cosa.
- Asumir valores (precios, URLs, textos) sin fuente verificable.
- Crear documentación o scripts nuevos si la tarea no lo requiere.

## Cuándo escalar al usuario

- Requisitos contradictorios.
- Cambio que rompe convención del repo sin alternativa obvia.
- Datos de referencia inaccesibles o ambiguos.
- Tarea que exige permisos o decisiones de producto (nueva feature vs fix acotado).

## Ejemplo de disciplina de alcance

**Pedido:** “Actualizá solo los precios de la categoría Apple.”

**Hacer:**
- Consultar fuente de verdad acordada.
- Actualizar únicamente el campo `price` (u equivalente) en productos Apple existentes.
- Reportar productos sin precio determinable.

**No hacer:**
- Agregar productos, cambiar imágenes, tocar estilos, refactorizar scripts de sync, commitear sin pedido.
