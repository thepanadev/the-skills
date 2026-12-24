# Proceso de validación

1. **Ficha.** Copia `templates/ficha.yaml` a `catalog/<id>.yaml`. Estado `inventariada`.
2. **Origen.** Clona el repo en un directorio vacío y propio (`/tmp/review/<id>/repo`), anota el
   commit exacto y lee `LICENSE`. Puerta 1. Estado `en-revision`.
3. **Leer todo antes de ejecutar nada.** Lista todos los archivos con su tamaño. Lee los
   `SKILL.md` y cada script. Busca imports y llamadas de red, subprocesos, escrituras, `eval`,
   y caracteres invisibles. Anota qué toca en `componentes` de la ficha. Puerta 2.
4. **Probar aislado.** Ejecuta los scripts desde otro directorio (`python3 -I ruta/script.py`),
   con entradas de prueba propias y salida a una carpeta temporal. Valida manifiestos con
   `claude plugin validate`. Puerta 3. Si pasan 1 a 3, estado `revisada`.
5. **Caso real.** Úsala en una tarea real. Si la skill es de un dominio que Fer no domina,
   úsala junto con `domina-skills`. Enlaza el brief o el resultado en el informe. Puerta 4.
   La página de ejemplo va en `thepanadev/the-pana-lab`, en `demos/<skill>-<caso>/` con su `lab.json`,
   y se enlaza en el campo `demos:` de la ficha.
6. **Calidad.** Verifica con fuentes los datos de dominio que la skill da por ciertos y
   comprueba el encaje (idioma, contexto). Puerta 5.
7. **Informe.** Copia `templates/revision.md` a `reviews/<id>/<AAAA-MM-DD>.md` y enlázalo en la ficha.
8. **Regenerar y PR.** `python3 scripts/catalogo.py` actualiza `CATALOG.md` y el marketplace.
   Abre un PR. Con las cinco puertas en `pasa`, el estado pasa a `aprobada`.

Si una puerta falla, el estado es `rechazada` o se queda en `revisada` con el motivo en `notas`.
