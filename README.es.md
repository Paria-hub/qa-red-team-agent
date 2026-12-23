# QA Red Team Agent

[English](README.md) · [Français](README.fr.md) · **Español** · [Deutsch](README.de.md)

Agente de QA adversarial para proyectos de videojuegos, definido por completo en Markdown e independiente del modelo. Ejecuta la regresión, ataca las funciones nuevas y emite un veredicto de publicación con pruebas, tras la aprobación humana de cada campaña.

**Estado**: v1.2, experimental · **Dependencias**: ninguna · **Licencia**: MIT

## Por qué

Un asistente de IA que acaba de escribir código no es buen juez de ese código: prueba sobre todo el caso normal, olvida las funciones existentes y a veces dice «probado» sin haber ejecutado nada.

| Problema | Respuesta |
|---|---|
| Sesgo del autor | Postura adversarial y reauditoría por una instancia con contexto nuevo |
| Regresiones silenciosas | Matriz de regresión versionada, revisada en cada actualización |
| Falso «probado» | Ningún PASS sin prueba de ejecución; lo demás se declara no probado |

## Funcionamiento

```mermaid
flowchart LR
    A[Cambio terminado] --> B[Análisis de impacto<br/>solo lectura]
    B --> C{Aprobación humana}
    C -->|NO| N[Diario]
    C -->|SÍ| D[Smoke +<br/>regresión]
    D --> E[Funciones nuevas +<br/>ataques]
    E --> F[Reauditoría]
    F --> G{{GO · CON RESERVAS · NO-GO}}
```

1. **Base de prueba**: busca y lee especificaciones, flujos de trabajo, convenciones y el diff.
2. **Documentos base**: redacta los que faltan e indica si cada afirmación está decidida, observada o propuesta.
3. **Aprobación**: presenta el alcance y espera una respuesta explícita.
4. **Campaña**: smoke, regresión, funciones nuevas, ataques, rendimiento, build, accesibilidad y seguridad.
5. **Reauditoría**: repite los fallos graves y cuestiona cada éxito crítico.
6. **Veredicto**: actualiza el informe, la matriz y el diario en el repositorio.

| Respuesta | Pruebas e informe | Cambios en el código | Commit |
|---|---|---|---|
| `SÍ` | Sí | No | No |
| `SÍ + CORRIGE` | Sí | Fallos confirmados, dentro del alcance | No |
| `NO` | No, se anota el rechazo | No | No |

| Veredicto | Condición |
|---|---|
| 🟢 **GO** | Todos los P0 pasan, ningún S1 ni S2 abierto, reauditoría hecha, funciones afectadas probadas |
| 🟠 **GO con reservas** | Todos los P0 afectados pasan, ningún S1 ni S2 abierto; quedan S3 o elementos sin probar, todos citados |
| 🔴 **NO-GO** | Un S1 o S2 abierto, un P0 afectado fallido, bloqueado o sin probar, o datos antiguos ilegibles |

## Dos estilos de informe

| Estilo | Para | Qué recibes |
|---|---|---|
| **PRO** | Desarrolladores | Veredicto, fallos con causa y ubicación, medidas, riesgos |
| **FÁCIL** | Quienes aún no programan | El mismo veredicto en palabras sencillas, algunos términos nuevos cada vez y una línea del informe pro explicada parte por parte |

FÁCIL tiene cinco niveles que llevan poco a poco a leer el informe PRO. Ambos estilos indican la misma gravedad y las mismas carencias.

## Herramientas

| Herramienta | Instrucciones | Skill | Subagente | Lanzar |
|---|---|---|---|---|
| **Codex** | `AGENTS.md` | `.agents/skills/` | `.codex/agents/` | `$qa-red-team` (`@` en la app) |
| **Google Antigravity** | `AGENTS.md`, `GEMINI.md` | `.agents/skills/` | `.agents/agents/` | `/qa-red-team` |
| **Claude Code** | `CLAUDE.md` | | `.claude/agents/` | «Run QA» |
| **Gemini CLI** | `GEMINI.md` | | | «Run QA» |
| **GitHub Copilot** | `.github/copilot-instructions.md` | | | «Run QA» |
| **Cursor** | `AGENTS.md` | | | «Run QA» |

El método está escrito en francés. El agente responde en tu idioma.

## Instalación

Desde la raíz de este repositorio, en Windows. Los archivos que ya existen en el proyecto no se reemplazan:

```powershell
robocopy . "C:\ruta\al\proyecto" /E /XC /XN /XO /XD .git /XF README*.md CLAUDE.md LICENSE
```

`robocopy` devuelve el código 1 cuando la copia funciona. Después:

1. En Claude Code, añade la línea `@AGENTS.md` al `CLAUDE.md` del proyecto.
2. Si el proyecto ya tenía `AGENTS.md`, `GEMINI.md` o `copilot-instructions.md`, añade el contenido a mano.
3. Conserva una copia de `LICENSE` si redistribuyes el agente.

## Límites conocidos

- La aprobación se basa en instrucciones, no en un control técnico. Un modelo puede ignorarla.
- La reauditoría solo es independiente si la herramienta admite subagentes.
- Todavía no se ha completado ninguna campaña con esta versión.
- En Codex CLI 0.166 se comprobó la carga de `AGENTS.md` y la detección del skill. Los archivos de Antigravity siguen su documentación, pero aún no se han ejecutado allí.
- No sustituye una prueba con jugadores ni una certificación de plataforma.

## Licencia

[MIT](LICENSE). Creado por [Paria-hub](https://github.com/Paria-hub), Dead Stump Studio, con la ayuda de Claude.
