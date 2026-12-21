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

## Licencia de las skills propias

MIT (decidido por Fer el 2026-12-21). `LICENSE` en la raíz cubre el repo y cada plugin propio
lleva su copia en `plugins/<id>/LICENSE` para que viaje con él al instalarse.
