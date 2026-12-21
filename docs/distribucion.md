# Distribución

## Claude Code (recomendado)

Este repo es un marketplace llamado `the-pana-approved`. `scripts/catalogo.py` lo genera a
partir de las fichas con estado `aprobada`:

```
/plugin marketplace add thepanadev/the-skills
/plugin install skill-enabler@the-pana-approved
```

- **Propias:** el código vive en `plugins/<id>/` y el marketplace apunta con ruta relativa.
- **Públicas sin modificar:** el marketplace apunta al repo del autor con `github` o
  `git-subdir`, **fijado al `sha` revisado**. Así nadie instala una versión que no se revisó.
- **Públicas modificadas:** fork en `thepanadev/<repo>` conservando `LICENSE` y autoría, y la
  ficha pasa a `tipo: fork`.

Referencia de formatos: https://code.claude.com/docs/en/plugins/marketplace-reference.md

## Otros lugares

- **claude.ai (Skills):** sube un zip de la carpeta de la skill (la que contiene `SKILL.md`).
- **Proyecto concreto:** copia la carpeta de la skill a `.claude/skills/` del proyecto.
- **Otros agentes:** `SKILL.md` es texto plano con frontmatter; se puede pegar al inicio de una
  conversación como modo, aunque se pierden los scripts.

## Decisión pendiente: licencia de las skills propias

`thepanadev/the-skills` es público, así que cualquiera puede leer y añadir el marketplace. Las
skills propias aún no tienen licencia (`UNLICENSED`): sin ella, nadie más tiene permiso legal
para usarlas ni redistribuirlas. Antes de distribuir hay que elegir una (por ejemplo MIT, o
CC BY 4.0 si se quieren tratar como contenido) y añadir `LICENSE`.
