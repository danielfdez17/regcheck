# Guion del vídeo de demostración — Práctica 3

Duración objetivo: **12–14 minutos**. Mínimo obligatorio: 10 minutos.  
Grabar sobre el producto real (`make up-fullstack` o `make dev` en ambos repos).  
Si la API pública responde el día de la grabación, se puede abrir también https://regcheck-production.up.railway.app/. El 22-12-2026 esa API devolvía 502, así que la grabación de referencia es local.  
Cuenta demo: `demo@example.com` / `DemoRegCheck1!`.

Los minutos de la matriz de trazabilidad son **orientativos** hasta que exista la grabación. Tras grabar, sustituirlos por los minutos reales y actualizar la portada con el enlace.

| Bloque | Minutos | Qué decir y mostrar |
|--------|---------|---------------------|
| Presentación | 00:00–01:00 | Nombre, entrega individual, problema: las pymes no traducen el RGPD a tareas y evidencias. |
| Requisitos | 01:00–02:00 | Lista RF-01…RF-10 y cambios: ISO 27001 oculto, PDF nativo, seguimiento persistido, despliegue local. |
| Arquitectura | 02:00–03:30 | Dos repos, React/Vite, FastAPI, SQLite/Postgres, JWT, Compose. |
| RF-02 | 03:30–04:15 | Login fallido, luego login demo. Mostrar el mensaje de error. |
| RF-01 | 04:15–04:45 | Panel con métricas, puntuación e historial. |
| RF-03 / RF-06 | 04:45–06:00 | Perfil: tipo, departamentos, servicio, cloud. Preguntas de seguimiento. ISO 27001 no aparece. |
| RF-04 / RF-05 | 06:00–07:00 | Generar evaluación. Mostrar reglas recomendadas y checklist priorizado. |
| RF-07 / RF-08 / RF-09 | 07:00–08:30 | Guardar, marcar un ítem como hecho, añadir evidencia, volver al panel y reabrir. |
| RF-10 | 08:30–09:15 | Exportar CSV, Markdown y PDF. |
| RNF-05 | 09:15–09:40 | Cambiar idioma EN/ES. |
| Errores y seguridad | 09:40–11:20 | Contraseña débil en registro, token ausente (API 401), rate limit si se puede mostrar sin alargar, cabeceras, secreto por defecto en producción. |
| Cierre | 11:20–12:30 | Limitaciones: API pública no operativa el 22-12-2026, evidencias solo metadatos, JWT en `sessionStorage`, CVEs residuales de dependencias, catálogo en inglés. Mostrar las URLs de GitHub y, si responde, la del frontend. |

## Comprobaciones antes de subir

- El vídeo dura 10 minutos o más.
- El texto de la pantalla se lee a 1080p o, como mínimo, 720p.
- No hay cortes que oculten fallos.
- El enlace funciona en una ventana de incógnito.
- Actualizar `P3_GrupoXX_Memoria` con el enlace y los minutos reales.
