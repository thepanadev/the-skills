# the-skills

Inventario, validación y distribución de las skills de IA con las que trabaja Fer:
las propias y las públicas de terceros. Una skill que pasa el proceso completo lleva
el sello **the-pana-approved**.

## Cómo está organizado

| Ruta | Qué hay |
| --- | --- |
| [`CATALOG.md`](CATALOG.md) | La tabla de todas las skills y su estado. Se genera, no se edita a mano. |
| `catalog/<id>.yaml` | La ficha de cada skill: origen, licencia, qué toca, estado y checklist. Es la fuente de verdad. |
| `reviews/<id>/<fecha>.md` | El informe de cada revisión: qué se leyó, qué se probó y con qué resultado. |
| `plugins/<id>/` | El código de las skills **propias**, empaquetado como plugin de Claude Code. |
| `.claude-plugin/marketplace.json` | El marketplace `the-pana-approved`. Se genera y solo lista skills con sello. |
| `docs/` | [El sello](docs/sello.md), [el proceso](docs/proceso.md) y [la distribución](docs/distribucion.md). |
| `templates/` | Plantillas de ficha y de informe. |
| `scripts/catalogo.py` | Valida las fichas y regenera `CATALOG.md` y el marketplace. |

Las skills **públicas no se copian** al repo. Se referencian por repositorio y commit
fijado, y solo se hace un fork en `thepanadev/` si hay que modificarlas.

## Añadir una skill en tres pasos

1. Copia `templates/ficha.yaml` a `catalog/<id>.yaml` y rellena origen y licencia.
2. Sigue [`docs/proceso.md`](docs/proceso.md): leer todo, probar aislado, probar en un caso real.
   Cada paso deja rastro en `reviews/<id>/`.
3. Ejecuta `python3 scripts/catalogo.py` y abre un PR. La CI comprueba que las fichas son coherentes.

## Instalar lo aprobado

```
/plugin marketplace add thepanadev/the-skills
/plugin install <id>@the-pana-approved
```

Ver [`docs/distribucion.md`](docs/distribucion.md) para claude.ai, otros agentes y uso sin plugin.
