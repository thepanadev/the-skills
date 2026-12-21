# El sello the-pana-approved

El sello dice una cosa concreta: **Fer (o alguien por Fer) leyó la skill entera, la
probó aislada, la usó en un caso real con buen resultado y sabe de dónde viene y
bajo qué licencia.** No dice que la skill sea perfecta ni que su autor esté
afiliado a the-pana.

## Estados

| Estado | Significa |
| --- | --- |
| `inventariada` | Existe la ficha. No se ha revisado nada. |
| `en-revision` | Se está pasando el checklist. |
| `revisada` | Pasó las puertas 1 a 3 (origen, seguridad, funciona). Se puede usar con cuidado, sin sello. |
| `aprobada` | Pasó las cinco puertas. Lleva el sello y entra en el marketplace. |
| `rechazada` | Falló alguna puerta de forma que no compensa arreglar. El informe dice por qué. |
| `retirada` | Tuvo sello y lo perdió (cambió el upstream, se encontró un problema, ya no se usa). |

## Las cinco puertas

Cada puerta vale `pasa`, `falla`, `pendiente` o `n/a`. El sello exige `pasa` en las cinco
(o `n/a` justificado en el informe).

### 1. Origen y licencia
- [ ] Se sabe quién la hizo y dónde vive (repo, ruta, commit fijado de 40 caracteres).
- [ ] La licencia está identificada (SPDX) y se leyó el archivo, no solo la etiqueta del repo.
- [ ] La licencia permite el uso previsto: uso propio, modificación y, si se va a distribuir, redistribución.
- [ ] Se anotan las obligaciones (mantener el aviso de copyright, atribución, copyleft).

### 2. Lectura completa y seguridad
Nada se ejecuta antes de esta puerta.
- [ ] Leídos todos los `SKILL.md`, referencias, plantillas y datos (JSON, YAML).
- [ ] Leídos todos los scripts, hooks, comandos y servidores MCP que trae.
- [ ] Inventario de lo que toca: red, credenciales, rutas donde escribe, comandos que lanza, navegador.
- [ ] Sin instrucciones ocultas: caracteres invisibles, texto que intente cambiar el comportamiento del agente fuera de su tarea, descargas en tiempo de ejecución.
- [ ] Sin dependencias sin fijar que se instalen solas.
- [ ] Respeta los términos de los servicios que toca (por ejemplo, nada de automatizar cuentas de terceros).

### 3. Funciona
- [ ] Se carga como skill o plugin (`claude plugin validate` si trae manifiesto).
- [ ] Sus scripts corren en un entorno aislado con entradas de prueba y dan lo que la documentación promete.
- [ ] Los fallos encontrados están anotados en el informe con su gravedad.

### 4. Probada en un caso real
- [ ] Se usó para una tarea real de Fer (no una demo), con el brief o caso enlazado.
- [ ] El resultado se comparó con la intención: qué salió bien, qué hubo que corregir a mano.

### 5. Calidad y encaje
- [ ] La `description` dispara la skill cuando toca y no cuando no toca.
- [ ] Los datos de dominio que afirma (límites de plataformas, normas, cifras) se verificaron con una fuente.
- [ ] Encaja con el idioma y el contexto en que Fer la va a usar.
- [ ] Mantenimiento razonable: autor activo o fork propio que se pueda mantener.

## Caducidad

El sello va atado a un **commit**. Si el upstream cambia, la nueva versión no hereda el sello:
se revisa el diff (puertas 2 y 3 como mínimo) y se actualiza la ficha. Toda skill aprobada se
revisa de nuevo como máximo a los 12 meses.

## Uso del nombre

En skills de terceros el sello se presenta como "revisada y aprobada por the-pana", siempre
con el autor original y su licencia visibles. Nunca se sugiere que el autor respalda el sello.
