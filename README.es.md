# QA Red Team Agent

**🌍 Leer esta página en**

| [🇬🇧 English](README.md) | [🇫🇷 Français](README.fr.md) | **🇪🇸 Español** | [🇩🇪 Deutsch](README.de.md) |
|:-:|:-:|:-:|:-:|

Agente de QA adversarial para proyectos de videojuegos, definido por completo en Markdown e independiente del modelo. Ejecuta la regresión, ataca las funciones nuevas y emite un veredicto de publicación con pruebas, tras la aprobación humana de cada campaña.

**Estado**: v1.3, experimental · **Dependencias**: ninguna · **Licencia**: MIT

## Por qué

Un asistente de IA que acaba de escribir código no es buen juez de ese código: prueba sobre todo el caso normal, olvida las funciones existentes y a veces dice «probado» sin haber ejecutado nada.

| Problema | Respuesta |
|---|---|
| Sesgo del autor | Postura adversarial y reauditoría por una instancia con contexto nuevo |
| Regresiones silenciosas | Matriz de regresión versionada, revisada en cada actualización |
| Falso «probado» | Ningún PASS sin prueba de ejecución; lo demás se declara no probado |

## Funcionamiento

```mermaid
flowchart TB
    subgraph P1["1 · Entender"]
        direction LR
        A["Cambio<br/>terminado"] --> B["Leer specs,<br/>flujos y diff"] --> C["Escribir los docs<br/>que faltan"] --> D["Localizar<br/>los riesgos"]
    end
    subgraph P2["2 · Atacar"]
        direction LR
        S["Smoke<br/>+ build"] --> O["Funciones<br/>existentes"] --> W["Funciones<br/>nuevas"] --> R["Ataques<br/>Red Team"] --> Q["Rendimiento,<br/>seguridad,<br/>accesibilidad"]
    end
    subgraph P3["3 · Juzgar"]
        direction LR
        U["Reauditoría por<br/>un agente nuevo"] --> V{{"GO · CON RESERVAS<br/>· NO-GO"}}
    end
    subgraph P4["4 · Explicar y aprender"]
        direction LR
        L["Informe PRO<br/>o FÁCIL"] --> H["Matriz y diario al día<br/>para la próxima vez"] --> K["Tú decides<br/>el commit"]
    end
    subgraph P5["Examen · mide al agente"]
        direction LR
        E["10 fallos ocultos<br/>nota sobre 100"]
    end
    subgraph P6["Previsto, aún sin construir"]
        direction LR
        F1["Equipo de<br/>especialistas"] ~~~ F2["Bloqueo técnico<br/>de la aprobación"] ~~~ F3["Memoria de fallos<br/>frecuentes"] ~~~ F4["Robot<br/>jugador"]
    end

    P1 --> G{"Aprobación<br/>humana"}
    G -->|"NO"| N["Anotado, no se<br/>ejecuta nada"]
    G -->|"SÍ o SÍ + CORRIGE"| P2
    P2 --> P3
    P3 <-->|"SÍ + CORRIGE"| X["Corregir el fallo<br/>y añadir su prueba<br/>y probar de nuevo,<br/>3 vueltas máximo"]
    P3 --> P4
    P4 ~~~ P5
    P5 ~~~ P6

    classDef read fill:#1f6feb,stroke:#1f6feb,color:#ffffff
    classDef human fill:#9e6a03,stroke:#9e6a03,color:#ffffff
    classDef attack fill:#b62324,stroke:#b62324,color:#ffffff
    classDef judge fill:#8250df,stroke:#8250df,color:#ffffff
    classDef report fill:#1a7f37,stroke:#1a7f37,color:#ffffff
    classDef later fill:#57606a,stroke:#8c959f,color:#ffffff,stroke-dasharray:5 5
    class A,B,C,D read
    class G,K human
    class S,O,W,R,Q,X attack
    class U,V,E judge
    class L,H,N report
    class F1,F2,F3,F4 later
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

## Examen

`exam/` contiene un pequeño survival horror cuyas pruebas pasan todas, pero que esconde 10 fallos. El agente debe encontrarlos a partir de la especificación.

```powershell
node exam/exam.js start "C:\temp\qa-examen"
```
```powershell
node exam/exam.js score "C:\temp\qa-examen"
```

`start` prepara una copia sin las respuestas y muestra el mensaje que hay que enviar. `score` da la nota: **+10** por fallo encontrado, **−5** por falsa alarma, con tres trampas. Requiere Node.js 20 o posterior. Las respuestas son públicas en `exam/key/`: la nota solo vale si el agente no las ha consultado.

## Instalación

Desde la raíz de este repositorio, en Windows. Los archivos que ya existen en el proyecto no se reemplazan:

```powershell
robocopy . "C:\ruta\al\proyecto" /E /XC /XN /XO /XD .git exam /XF README*.md CLAUDE.md LICENSE
```

`robocopy` devuelve el código 1 cuando la copia funciona. Después:

1. En Claude Code, añade la línea `@AGENTS.md` al `CLAUDE.md` del proyecto.
2. Si el proyecto ya tenía `AGENTS.md`, `GEMINI.md` o `copilot-instructions.md`, añade el contenido a mano.
3. Conserva una copia de `LICENSE` si redistribuyes el agente.

## Límites conocidos

- La aprobación se basa en instrucciones, no en un control técnico. Un modelo puede ignorarla.
- La reauditoría solo es independiente si la herramienta admite subagentes.
- Todavía no se ha completado ninguna campaña con esta versión ni se ha publicado ninguna nota del examen.
- En Codex CLI 0.166 se comprobó la carga de `AGENTS.md` y la detección del skill. Los archivos de Antigravity siguen su documentación, pero aún no se han ejecutado allí.
- No sustituye una prueba con jugadores ni una certificación de plataforma.

## Licencia

[MIT](LICENSE). Creado por [Paria-hub](https://github.com/Paria-hub), Dead Stump Studio, con la ayuda de Claude.
