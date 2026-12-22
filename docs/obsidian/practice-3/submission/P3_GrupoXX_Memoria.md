# Práctica 3 — Memoria técnica

**Producto:** RegCheck — *Rules to actionable list translator*  
**Grupo:** XX (pendiente de confirmar en el campus)  
**Integrante:** Daniel Fernández  
**Fecha:** 22 de diciembre de 2026  
**Modalidad:** entrega individual tardía de recuperación  
**Repositorio frontend:** https://github.com/danielfdez17/regcheck  
**Repositorio API:** https://github.com/danielfdez17/regcheck-backend  
**Etiqueta de entrega:** `v1.0-practica3` en ambos repositorios  
**Aplicación desplegada:** https://regcheck-production.up.railway.app/  
**API desplegada:** https://regcheck-backend-production.up.railway.app/  
**Vídeo:** pendiente de grabación y publicación (el enlace se añadirá en esta portada antes del envío)

La fecha oficial de la Práctica 3 era el 16 de octubre de 2026. Esta memoria documenta el producto etiquetado el 22 de diciembre de 2026. La aceptación de una entrega fuera de plazo debe confirmarse con el profesorado antes de grabar el vídeo y enviar el campus.

Comprobación de enlaces el 22-12-2026: los dos repositorios GitHub son públicos y la etiqueta `v1.0-practica3` apunta al commit de `main` de cada repo. La URL del frontend responde HTTP 200. La API pública y el proxy `/api` del frontend responden HTTP 502. El enunciado no obliga a un despliegue en internet; la demostración de referencia sigue siendo local o con Docker mientras la API pública no responda.

---

## Índice

1. Portada  
   1.1 Enlaces de la entrega  
   1.2 Qué no cierra esta memoria  
2. Resumen ejecutivo  
3. Punto de partida  
4. Requisitos  
5. Arquitectura y decisiones técnicas  
   5.11 Despliegue público en Railway  
6. Funcionalidades implementadas  
7. Seguridad del producto  
8. Pruebas y evidencias  
   8.6 Comprobación de enlaces del 22-12-2026  
9. Matriz de trazabilidad  
10. Limitaciones y trabajo futuro  
11. Reparto del trabajo  
12. Uso de herramientas de IA  
13. Anexos

---

## 1. Portada

Los datos de portada figuran al inicio de este documento: producto, grupo, integrante, fecha, repositorios, etiqueta, URLs desplegadas y vídeo. El número de grupo y el enlace del vídeo se completarán cuando el campus publique el primero y exista la grabación.

Esta entrega es individual. El enunciado habla de grupos porque esa es la norma de la asignatura; el trabajo de la Práctica 1 ya fue individual.

### 1.1 Enlaces de la entrega

El campus pide el PDF y, en la portada y en el comentario, el enlace al vídeo y al repositorio. Como el producto está partido en dos repos y hay un despliegue publicado, se incluyen todos.

| Recurso | URL | Estado el 22-12-2026 |
|---------|-----|----------------------|
| Frontend GitHub | https://github.com/danielfdez17/regcheck | Público; `main` y tag `v1.0-practica3` en `3f72071` |
| API GitHub | https://github.com/danielfdez17/regcheck-backend | Público; `main` y tag `v1.0-practica3` en `4b6eab0` |
| Aplicación | https://regcheck-production.up.railway.app/ | HTTP 200; carga la SPA |
| API | https://regcheck-backend-production.up.railway.app/api/v1/health | HTTP 502 |
| Proxy de la SPA | https://regcheck-production.up.railway.app/api/v1/health | HTTP 502 |
| Vídeo | Pendiente | No se puede comprobar hasta la subida |

Los repositorios se abrieron sin sesión de GitHub. Al ser públicos no hace falta invitar al profesorado. El vídeo sigue siendo un entregable obligatorio: sin él la práctica no puede aprobarse.

### 1.2 Qué no cierra esta memoria

Quedan fuera del código y de esta revisión: el número de grupo, la confirmación de entrega tardía, la grabación de al menos 10 minutos y el envío al campus. Esos huecos están marcados en la lista de entrega.

## 2. Resumen ejecutivo

RegCheck ayuda a pymes y equipos técnicos a traducir el RGPD a un trabajo operativo: recoger el contexto de la empresa, recomendar controles aplicables, generar una checklist priorizada, registrar evidencias y exportar un informe.

El destinatario es una organización que trata datos personales y no tiene un equipo jurídico dedicado. El usuario se registra, describe el tipo de empresa, departamentos, servicio, uso de cloud, edificios y VPN, responde preguntas de seguimiento y obtiene acciones concretas con la evidencia que un auditor suele pedir.

El producto se entrega como dos repositorios GitHub: una SPA React + Vite y una API FastAPI con persistencia SQLite en desarrollo y PostgreSQL en Docker. Un tercero puede instalarlo siguiendo el README, con contenedores o en local, y entrar con la cuenta demo documentada.

Estado de la entrega: los requisitos funcionales reconstruidos de la Práctica 1 están implementados y demostrados en local. Los repositorios están publicados y etiquetados `v1.0-practica3`. El frontend de Railway responde; la API pública devolvía 502 el 22-12-2026, así que el flujo completo autenticado no puede demostrarse todavía en esa URL. La demostración de referencia es local o con Docker, opción admitida por el enunciado. Quedan pendientes de acción humana la grabación del vídeo de al menos 10 minutos y el envío al campus.

RegCheck no sustituye el asesoramiento jurídico. El resultado es informativo y debe contrastarse con un DPO o asesor cualificado. El criterio de producto funcional de la Práctica 3 es instalar, completar el flujo y demostrar cada requisito.

---

## 3. Punto de partida

### 3.1 Resumen de la Práctica 1

La Práctica 1 pedía una herramienta web de ciberseguridad asistida por IA, con panel, repositorio GitHub, despliegue y documentación. RegCheck se situó en el bloque de regulación y cumplimiento, cerca del analizador de gaps RGPD/LOPD y del simulador de auditoría.

En mayo de 2026 el MVP ya permitía registro, perfil de empresa, recomendación de reglas RGPD, checklist, historial, evidencias en metadatos y exportación HTML/CSV/Markdown. El informe interno del 22-05-2026 (`docs/obsidian/PROJECT-REPORT.md`) describe esa versión 0.1.0.

La memoria original de la Práctica 1 no está en el espacio de trabajo. Los requisitos de esta entrega se reconstruyen a partir del enunciado de la Práctica 1, la base de conocimiento Obsidian, el informe de mayo y el código. Si aparece la memoria original con otra redacción, debe prevalecer su lista, manteniendo los identificadores `RF-xx` / `RNF-xx`.

### 3.2 Feedback recibido

El único feedback conservado es la calificación final de la Práctica 1: **8/10**. No hay comentarios escritos. La revisión de Practice 3 usa esa nota como punto de partida y trata como deuda lo que el propio informe de mayo marcó como parcial: PDF nativo, scoring formal, ocultar ISO 27001, pruebas automatizadas, rate limiting y despliegue Hetzner.

### 3.3 Qué prometía el MVP de mayo y qué faltaba

El informe del 22-05-2026 describía un MVP funcional de extremo a extremo, pero dejaba constancia de varios huecos que Practice 3 debía cerrar o justificar:

- Exportación PDF nativa pendiente; solo HTML imprimible, CSV y Markdown.
- ISO 27001 presente en el seed y marcado para ocultar.
- Scoring formal de la semana 3 del plan original solo parcialmente cubierto con métricas done/total.
- Sin pruebas automatizadas; el CI se limitaba a typecheck/lint/build o pylint.
- Sin rate limiting, sin rechazo del secreto JWT por defecto y sin CSP.
- Arranque en dos repositorios, sin Compose de stack completo ni cuenta demo documentada.
- Despliegue Railway en lugar de Hetzner.
- Preguntas de seguimiento visibles en la UI, pero no modeladas como campos persistentes.

Esos puntos coinciden con la clasificación inicial de esta entrega. Practice 3 no abre un producto nuevo: cierra esa lista.

### 3.4 Clasificación inicial tras el smoke test del 19-12-2026

Antes de cerrar huecos se arrancó el stack local y se clasificó cada requisito.

| ID | Clasificación inicial | Motivo |
|----|----------------------|--------|
| RF-01 | Cumplido | El panel mostraba métricas e historial |
| RF-02 | Cumplido | Signup, login y JWT funcionaban |
| RF-03 | Cumplido | El perfil se capturaba en API y UI |
| RF-04 | Cumplido | El motor recomendaba reglas según contexto |
| RF-05 | Cumplido | La checklist traía prioridad, acción y evidencia |
| RF-06 | Parcial | Las respuestas de seguimiento no se persistían como campos propios |
| RF-07 | Cumplido | Crear, listar, abrir y actualizar evaluaciones |
| RF-08 | Cumplido | Estados `pending` / `in_progress` / `done` |
| RF-09 | Cumplido | Metadatos de evidencia persistidos |
| RF-10 | Parcial | CSV y Markdown sí; PDF nativo no |
| RNF-01 | Parcial | Arranque en dos repos, README con huecos, sin cuenta demo |
| RNF-02 | Parcial | Había licencia y `.env.example`, README incompleto para Practice 3 |
| RNF-03 | A revisar | Hetzner no se completó; Railway devolvía 404 |
| RNF-04 | Parcial | Auth y aislamiento sí; sin rate limit ni rechazo del secreto por defecto |
| RNF-05 | Cumplido | UI EN/ES |
| RNF-06 | Parcial | Compose por repo, sin stack completo |
| RNF-07 | Parcial | Informe de mayo sí; memoria de Practice 3 no |
| RNF-08 | Cumplido | Roadmap en el informe de mayo |

ISO 27001 seguía siendo seleccionable aunque el informe de mayo pedía ocultarlo. Se trató como limpieza de RF-03/RF-04.

---

## 4. Requisitos

### 4.1 Lista numerada vigente

| ID | Requisito |
|----|-----------|
| RF-01 | Panel web con métricas visuales de la evaluación |
| RF-02 | Registro e inicio de sesión con correo y contraseña |
| RF-03 | Captura del contexto: tipo, departamentos, servicio, frameworks, cloud, edificios, VPN |
| RF-04 | Recomendación de reglas RGPD aplicables a ese contexto |
| RF-05 | Checklist priorizada con acciones concretas y petición de evidencia |
| RF-06 | Preguntas de seguimiento dinámicas según el contexto operativo |
| RF-07 | Guardar, reabrir, listar y actualizar evaluaciones del usuario actual |
| RF-08 | Seguimiento del estado (`pending` / `in_progress` / `done`) |
| RF-09 | Almacenar metadatos de evidencia (etiqueta, URL, notas) |
| RF-10 | Exportar informes en CSV, Markdown y PDF o equivalente justificado |
| RNF-01 | Instalación desde el README en una máquina limpia o con contenedores |
| RNF-02 | Historial GitHub, README, `.env.example`, licencia y `.gitignore` |
| RNF-03 | Despliegue accesible (la Práctica 1 pedía Hetzner; se usó Railway) |
| RNF-04 | Autenticación, aislamiento, validación de entradas y secretos |
| RNF-05 | Interfaz bilingüe EN/ES |
| RNF-06 | Camino de ejecución con Docker |
| RNF-07 | Documentación profesional |
| RNF-08 | Roadmap de la Práctica 2 (entregable histórico de la Práctica 1) |

### 4.2 Requisitos modificados

**RF-03 / RF-04 — ISO/IEC 27001**  
Versión original reconstruida: el selector podía incluir GDPR e ISO 27001.  
Versión nueva: solo GDPR es seleccionable; la regla `iso_27001_control_baseline` queda oculta.  
Justificación: el catálogo no implementa un conjunto ISO completo. Mostrarlo prometía un framework no soportado. El informe de mayo ya lo marcaba para ocultar.

**RF-10 — exportación PDF**  
Versión original: PDF, CSV y Markdown. En mayo solo existía HTML imprimible a PDF.  
Versión nueva: la API genera un PDF nativo con fpdf2. HTML imprimible se mantiene como vía secundaria.  
Justificación: se cerró el requisito original en lugar de rebajarlo.

**RF-06 — seguimiento dinámico**  
Versión original: preguntas de seguimiento según contexto. En mayo las respuestas se concatenaban al texto del servicio y no se guardaban como campos.  
Versión nueva: cada respuesta vive en campos del perfil (`development_lifecycle_notes`, `cloud_provider`, `cyber_monitoring_notes`, `physical_control_notes`, `vpn_mfa_enabled`) y reaparece al reabrir la evaluación.

**RNF-03 — despliegue**  
Versión original: Hetzner. En mayo se usó Railway. El 19-12-2026 esas URLs respondían 404.  
Versión nueva: la instalación y la demostración de referencia son locales o con Docker. Además se publican las URLs de Railway: frontend `https://regcheck-production.up.railway.app/` y API `https://regcheck-backend-production.up.railway.app/`.  
Justificación: el enunciado de la Práctica 3 no obliga a un despliegue en internet. El 22-12-2026 el frontend respondía 200 y la API 502, de modo que la URL pública todavía no sostiene el flujo autenticado completo. Hetzner no se completó.

**Scoring**  
La planificación de la Práctica 1 mencionaba una lógica de autoevaluación. No había un modelo formal. Practice 3 añade una puntuación simple: porcentaje de ítems en estado `done`. No se presenta como un score de madurez ponderado.

### 4.3 Comportamiento actual por requisito

| ID | Comportamiento que se puede demostrar hoy |
|----|-------------------------------------------|
| RF-01 | El panel autenticado muestra puntuación, prioridad alta pendiente, controles hechos/totales e historial de la última evaluación persistida. |
| RF-02 | Un usuario nuevo puede registrarse; el demo entra con correo y contraseña; un login inválido no abre el panel. |
| RF-03 | El editor recoge tipo, departamentos, servicio, GDPR, cloud, edificios y VPN. ISO 27001 no se ofrece. |
| RF-04 | El perfil de la demo recomienda datos personales, DevSecOps, cloud y monitorización/IR. |
| RF-05 | Cada ítem trae prioridad, acción y petición de evidencia. |
| RF-06 | Las preguntas aparecen según contexto y sus respuestas se guardan y reaparecen. |
| RF-07 | La evaluación se lista, se reabre y se actualiza; otro usuario recibe 404. |
| RF-08 | El estado cambia entre pendiente, en curso y hecho, y el cambio sobrevive a un refresh. |
| RF-09 | Notas y URL quedan asociadas al ítem. |
| RF-10 | Se descargan CSV, Markdown y PDF de una evaluación guardada. |
| RNF-01 | El README describe clones, `.env`, Compose o `make dev`, puertos y demo. |
| RNF-02 | Hay historial, licencia MIT, `.gitignore`, `.env.example` y la etiqueta `v1.0-practica3` en ambos repos. |
| RNF-03 | La demo de referencia es local/Docker. El frontend público responde; la API pública devolvía 502 el 22-12-2026. |
| RNF-04 | Auth, aislamiento, validación, rate limit, secreto de producción y cabeceras. |
| RNF-05 | La cáscara de la UI cambia entre inglés y español. |
| RNF-06 | Hay Docker por servicio y un Compose de stack completo. |
| RNF-07 | Existe esta memoria, capturas actualizadas el 22-12-2026 y el informe de mayo. El vídeo sigue pendiente. |
| RNF-08 | El roadmap de la Práctica 2 está en el informe de mayo, sección 24. |

### 4.4 Clasificación final

| ID | Estado final |
|----|----------------|
| RF-01 … RF-10 | Cumplido |
| RNF-01, RNF-02, RNF-04, RNF-05, RNF-06, RNF-08 | Cumplido |
| RNF-03 | Modificado: demo local/Docker; URLs Railway publicadas, API pública aún no operativa |
| RNF-07 | Parcial hasta vídeo y envío |

RNF-02 queda cumplido: la etiqueta `v1.0-practica3` está publicada en ambos repositorios.

---

## 5. Arquitectura y decisiones técnicas

### 5.1 Componentes

```text
Navegador (React SPA)
    |  JWT en sessionStorage
    v
Frontend Vite :3001  --dev-->  API directa
Frontend nginx :3001 --prod--> proxy /api
    |
    v
FastAPI :8000
    |-- /api/v1/auth
    |-- /api/v1/gdpr
    v
SQLite (make dev)  |  PostgreSQL 16 (Docker)
```

El frontend vive en `regcheck`. La API vive en `regcheck-backend`. Ambos se clonan como hermanos para el Compose de stack completo.

### 5.2 Tecnologías y motivo

| Pieza | Elección | Motivo |
|-------|----------|--------|
| UI | React 18 + TypeScript + Vite | SPA ligera, ya usada en el MVP |
| API | FastAPI + Pydantic | Validación, OpenAPI y tipado |
| Persistencia | SQLModel | Modelos y sesiones con poco código |
| Auth | bcrypt + JWT Bearer | Adecuado a una SPA sin cookies de sesión |
| PDF | fpdf2 | Generación nativa sin servicio externo |
| Contenedores | Docker Compose | Instalación reproducible |
| i18n | i18next | UI EN/ES ya existente |

### 5.3 Decisiones relevantes de Practice 3

1. **Dos repositorios se mantienen.** Unificarlos retrasaría el cierre de requisitos. El README documenta el layout de clones hermanos.
2. **Compose de stack completo** en el repo frontend: Postgres, API y nginx.
3. **Cuenta demo sembrada** al arrancar si `REGCHECK_SEED_DEMO_USER=true`. El correo `.local` fue rechazado por `EmailStr`; se usa `demo@example.com`.
4. **El motor sigue siendo determinista.** No se añadió un asistente LLM. Un extra no compensaría requisitos originales abiertos.
5. **Las reglas recomendadas se fusionan con las seleccionadas** en el backend. Tras guardar, la UI sincroniza las reglas persistidas para no mostrar solo la selección previa.
6. **El panel lee el historial persistido** cuando no se está editando, para que las métricas coincidan con la última evaluación guardada.
7. **La interfaz se rehízo como espacio GRC** el 20-12-2026: navegación Panel/Evaluaciones, login partido, tabla de historial y editor en dos columnas. No añade requisitos nuevos; mejora la lectura del producto entregado.

### 5.4 Cambios respecto a mayo de 2026

| Área | Mayo 2026 | Diciembre 2026 |
|------|-----------|----------------|
| Seguimiento | Texto mezclado en el servicio | Campos persistidos |
| PDF | HTML imprimible | PDF nativo + HTML |
| ISO 27001 | Visible | Oculto |
| Scoring | done/total | Porcentaje de cumplimiento |
| Instalación | Dos READMEs incompletos | README, demo y Compose fullstack |
| Seguridad | bcrypt/JWT/aislamiento | + rate limit, secreto de producción, cabeceras |
| Pruebas | Sin pytest | 15 tests de API mapeados a requisitos |
| Interfaz | MVP con copy Playground/SQLite | Espacio GRC, Panel/Evaluaciones |
| Despliegue | Railway | Local/Docker de referencia; frontend Railway 200; API Railway 502 el 22-12-2026 |

### 5.5 Flujo principal de una evaluación

1. El usuario se autentica y el frontend guarda el JWT.
2. El editor carga `GET /api/v1/gdpr/rule-selector` y muestra reglas y opciones de perfil.
3. Mientras se edita el perfil, la UI construye una vista previa local. Esa vista previa no sustituye el guardado.
4. `POST /api/v1/gdpr/assessments` o `PATCH /api/v1/gdpr/assessments/{id}` persiste la instantánea. El backend fusiona las reglas marcadas con las recomendadas.
5. Cada cambio de estado o evidencia llama a `PATCH .../checklist-items/{item_id}` y devuelve la evaluación actualizada, incluida la puntuación.
6. El panel lista el historial con `GET /api/v1/gdpr/assessments` y permite reabrir con `GET .../{id}`.
7. La exportación lee la instantánea persistida; no exporta un borrador no guardado.

Este flujo es el que se recorre en el vídeo requisito por requisito.

### 5.6 API relevante

| Método | Ruta | Uso |
|--------|------|-----|
| POST | `/api/v1/auth/signup` | Alta de tenant y usuario |
| POST | `/api/v1/auth/login` | Emisión de JWT |
| GET | `/api/v1/auth/me` | Perfil de la sesión |
| GET | `/api/v1/gdpr/rule-selector` | Catálogo y opciones de perfil |
| POST | `/api/v1/gdpr/assessments` | Crear evaluación |
| GET | `/api/v1/gdpr/assessments` | Historial del usuario |
| GET | `/api/v1/gdpr/assessments/{id}` | Reabrir |
| PATCH | `/api/v1/gdpr/assessments/{id}` | Regenerar conservando estado y evidencias de ítems que siguen existiendo |
| PATCH | `/api/v1/gdpr/assessments/{id}/checklist-items/{item_id}` | Estado y evidencias |
| GET | `/api/v1/gdpr/assessments/{id}/export?format=` | CSV, Markdown o PDF |

Swagger queda en `/api/docs`. Las rutas GDPR responden 401 sin token.

### 5.7 Motor de reglas

El motor es determinista y explicable. Parte siempre de `personal_data_processing`. Añade reglas por departamento, por palabras clave del servicio (`soc`, `cloud`, `web`, `satellite`, etc.), por framework GDPR y por interruptores de cloud, edificios y VPN. Después elimina duplicados y descarta identificadores ocultos.

Esa explicabilidad importa en un máster de ciberseguridad: un auditor o un profesor puede seguir por qué apareció «Ensure SOC log coverage» a partir del texto del servicio, sin depender de un modelo generativo.

Reglas visibles actuales:

| ID | Etiqueta |
|----|----------|
| personal_data_processing | Personal data processing |
| secure_sdlc_devsecops | DevSecOps secure SDLC |
| cloud_security_controls | Cloud security controls |
| physical_access_and_video_control | Physical access and cameras |
| remote_work_vpn_and_password_policy | Remote work VPN and password policy |
| security_monitoring_incident_response | Security monitoring and incident response |
| satellite_and_telemetry_security | Satellite and telemetry security |
| website_security_and_privacy | Website security and privacy |
| employee_data_and_access_governance | Employee data and access governance |

`iso_27001_control_baseline` permanece en el seed por compatibilidad histórica, pero el selector no la devuelve.

### 5.8 Estructura del frontend

La SPA se organiza en autenticación, shell, panel, editor de evaluaciones y cliente API. El editor mantiene el perfil en estado local, construye la vista previa y solo persiste al guardar. Tras guardar, adopta las reglas que devolvió el backend. El panel no monta el editor: lee el historial y abre una evaluación concreta.

### 5.9 Estructura del backend

La API separa routers (`auth`, `gdpr`), esquemas Pydantic, catálogo, persistencia de evaluaciones, exportación y utilidades de seguridad. El arranque inicializa la base, siembra el catálogo y, si procede, la cuenta demo. Las pruebas levantan la aplicación con `TestClient` y una base aislada.

### 5.10 Modelo de datos

Hay tenants, usuarios y evaluaciones. Cada evaluación guarda el perfil JSON, las reglas seleccionadas, la checklist con estado y evidencias, y pertenece a un `tenant_id` y a un `created_by_user_id`. Un usuario no puede leer la evaluación de otro: la API responde 404.

El catálogo RGPD se siembra al arrancar: modos de dominio, reglas e ítems plantilla. El contenido de la checklist permanece en inglés; la UI sí está traducida.

### 5.11 Despliegue público en Railway

Hay dos servicios Railway, uno por repositorio. El frontend se construye con `frontend/Dockerfile`: Node genera la SPA y nginx sirve los estáticos en el puerto del contenedor. Las llamadas del navegador van a `/api` en el mismo origen; nginx reenvía a la API. Así la CSP puede mantener `connect-src 'self'`.

La API se construye con `backend/Dockerfile`. En Railway recibe `DATABASE_URL` o `DATABASE_PRIVATE_URL` de PostgreSQL. El código reescribe `postgres://` y `postgresql://` a `postgresql+psycopg://`, porque la dependencia instalada es psycopg v3 y no psycopg2. El proceso escucha en `PORT`.

```text
Usuario
  -> https://regcheck-production.up.railway.app/          (nginx + SPA)
       -> /api/*  proxy
            -> API FastAPI en Railway
                 -> PostgreSQL gestionado
```

El 22-12-2026 el servicio frontend estaba en el commit etiquetado y respondía. El servicio de API también figuraba desplegado sobre `4b6eab0`, pero `/api/v1/health` devolvía 502 tanto en el host de la API como a través del proxy. Mientras eso no se corrija, un evaluador no puede completar login ni checklist en la URL pública. La misma etiqueta, clonada y arrancada con `make up-fullstack`, sí permite el flujo completo.

Variables mínimas del despliegue público:

| Servicio | Variable | Uso |
|----------|----------|-----|
| API | `DATABASE_URL` | Postgres de Railway |
| API | `REGCHECK_JWT_SECRET_KEY` | Secreto distinto del valor de ejemplo |
| API | `REGCHECK_ENVIRONMENT` | `production` para rechazar el secreto por defecto |
| API | `REGCHECK_FRONTEND_ORIGIN` | `https://regcheck-production.up.railway.app` |
| API | `REGCHECK_SEED_DEMO_USER` | `true` solo mientras dure la evaluación académica |
| Frontend | `REGCHECK_API_BASE_URL` | URL interna o pública de la API para el proxy nginx |

---

## 6. Funcionalidades implementadas

### 6.1 Acceso (RF-02)

El usuario se registra con nombre, empresa, correo y contraseña. La política exige 12–128 caracteres, mayúscula, minúscula, dígito y símbolo, sin espacios. El login devuelve un JWT. Unas credenciales incorrectas muestran `Invalid email or password.`

![Figura 4. Pantalla de inicio de sesión en español, con el espacio de producto a la izquierda y el formulario a la derecha. Requisitos RF-02 y RNF-05. Captura local del 22-12-2026.](../screenshots/fig-04-login.png)

![Figura 5. Login inválido: el sistema muestra `Invalid email or password.` y no entra al panel. Requisito RF-02. Captura local del 22-12-2026.](../screenshots/fig-05-invalid-login.png)

### 6.2 Panel (RF-01)

Tras autenticarse, el panel muestra puntuación de cumplimiento, prioridad alta pendiente, controles hechos/totales e historial. Las cifras salen de la última evaluación persistida.

![Figura 1. Panel en español con métricas persistidas: puntuación 18 %, 6 controles de alta prioridad pendientes, 2/11 hechos y 1 evaluación guardada. Requisitos RF-01 y RF-07. Captura local del 22-12-2026.](../screenshots/fig-01-dashboard-es.png)

### 6.3 Perfil y seguimiento (RF-03, RF-06)

El editor recoge tipo de empresa, servicio, departamentos, frameworks, cloud, edificios y VPN. Según el contexto aparecen preguntas de seguimiento. En la demo: desarrollo → notas de ciclo de vida; cloud → proveedor; servicio SOC → notas de monitorización. ISO 27001 no aparece en frameworks ni en reglas.

![Figura 2. Evaluación reabierta: cloud activo y preguntas de seguimiento persistidas (`Threat modeling in CI`, `SIEM with 24/7 on-call`). El proveedor de cloud persistido es `AWS`. Requisitos RF-03, RF-04 y RF-06. Captura local del 22-12-2026.](../screenshots/fig-02-profile-followups.png)

### 6.4 Recomendación y checklist (RF-04, RF-05)

Para el perfil `startup` + desarrollo + cloud + servicio «SOC monitoring with cloud workloads», el motor recomienda procesamiento de datos personales, DevSecOps, controles cloud y monitorización/IR. Cada ítem trae prioridad, acción concreta y petición de evidencia.

Ejemplos de la demo persistida:

| Ítem | Prioridad | Para qué sirve |
|------|-----------|----------------|
| Document processing activities | high | Inventario de tratamientos (RoPA) |
| Publish a privacy policy | high | Política pública con base jurídica y contacto |
| Integrate threat modeling in delivery | high | Evidencia de SDLC seguro |
| Harden cloud identities and roles | high | IAM y responsabilidad compartida |
| Ensure SOC log coverage | high | Cobertura de logs del servicio SOC |
| Run incident response exercises | high | Prueba de que el plan de IR se ensaya |

La UI agrupa los ítems por regla. Tras el arreglo de sincronización, al reabrir aparecen las cuatro reglas y los once ítems, no solo el bloque de datos personales.

### 6.4.1 Qué ve el usuario en cada ítem

Cada fila muestra título, prioridad, estado, acción concreta, petición de evidencia, formulario de metadatos y la lista de evidencias ya guardadas. El estado se cambia con el selector `PENDING` / `IN PROGRESS` / `DONE`. Guardar evidencia exige al menos una nota o una URL. Una URL sin esquema se normaliza en el cliente antes de persistir.

Si el usuario intenta editar un ítem sobre una vista previa no guardada, la UI pide guardar primero. Eso evita evidencias huérfanas sobre un borrador que no existe en base de datos.

### 6.5 Historial, estado y evidencias (RF-07, RF-08, RF-09)

Guardar crea o actualiza una instantánea. El usuario puede reabrirla desde el panel. Cada ítem cambia de estado y admite notas o URL de evidencia. En la demo persistida, «Document processing activities» está en hecho con la nota «RoPA stored in compliance drive», y «Publish a privacy policy» también está hecho. Al reabrir, el estado y la evidencia siguen ahí.

![Figura 6. Controles en HECHO con metadatos de evidencia guardados. Requisitos RF-08 y RF-09. Captura local del 22-12-2026.](../screenshots/fig-06-checklist-status-evidence.png)

### 6.6 Exportación (RF-10)

HTML se genera en el navegador. CSV, Markdown y PDF se descargan de `GET /api/v1/gdpr/assessments/{id}/export?format=`. El PDF de la demo comienza por `%PDF-1.3`. Markdown incluye las respuestas de seguimiento, por ejemplo `Cloud provider: AWS`.

### 6.7 Internacionalización (RNF-05)

El selector de idioma cambia la cáscara de la UI a español o inglés. Los títulos de la checklist sembrada siguen en inglés; se declara como limitación.

### 6.8 Recorrido de uso de la demo

1. Entrar con `demo@example.com` / `DemoRegCheck1!`.
2. Pulsar «Crear nueva evaluación».
3. Tipo `startup`, departamento `development`, servicio `SOC monitoring with cloud workloads`, cloud activado.
4. Completar seguimiento: `Threat modeling in CI`, `AWS`, `SIEM with 24/7 on-call`.
5. Generar. Comprobar cuatro reglas recomendadas y once ítems.
6. Marcar un ítem como hecho y guardar una nota de evidencia.
7. Exportar PDF.
8. Volver al panel y comprobar que las métricas coinciden con la evaluación persistida.
9. Reabrir: el seguimiento, el estado y la evidencia siguen presentes.
10. Cerrar sesión e intentar un login inválido.

El recorrido funcional se ejecutó el 19-12-2026. El 22-12-2026 se recapturaron las figuras sobre la interfaz GRC vigente. En esa recaptura el historial local mostraba 2/11 hechos y puntuación 18 %, porque un segundo control se había marcado como hecho después de la sesión del 19-12. Las figuras 1, 2, 4, 5 y 6 corresponden a esa interfaz actual.

### 6.9 Errores visibles para el usuario

La Práctica 3 exige un comportamiento razonable ante fallos. En la UI:

- Login incorrecto: mensaje en el formulario, sin entrar al panel.
- Contraseña débil en el registro: la API responde 422 y el formulario muestra el error.
- Token ausente o caducado: las llamadas protegidas fallan y la sesión vuelve al acceso.
- Evaluación inexistente o ajena: la API responde 404; el panel muestra un error de carga, no un detalle interno.
- Backend caído: el panel indica que no hay conexión en lugar de quedarse en blanco.
- Evidencia vacía: la UI pide notas o URL antes de guardar.

La API de login no distingue «usuario inexistente» de «contraseña incorrecta».

### 6.10 Instalación (RNF-01, RNF-06)

Camino recomendado:

```bash
git clone https://github.com/danielfdez17/regcheck.git
git clone https://github.com/danielfdez17/regcheck-backend.git
cd regcheck
cp .env.example .env
make up-fullstack
```

UI: http://localhost:3001  
API: http://localhost:8000/api/docs  
Demo: `demo@example.com` / `DemoRegCheck1!`

El camino local usa `make install` y `make dev` en cada repo. El backend de desarrollo usa SQLite.

---

## 7. Seguridad del producto

### 7.1 Activos y modelo STRIDE reducido

Activos: cuentas, hashes de contraseña, JWT, perfiles de empresa, evaluaciones y evidencias.

Atacantes plausibles: un usuario autenticado que intente leer evaluaciones ajenas; un atacante anónimo que pruebe contraseñas; un atacante de red en un despliegue mal configurado; un repositorio con secretos filtrados.

| Amenaza | Ejemplo en RegCheck | Control actual |
|---------|---------------------|----------------|
| Spoofing | Login con credenciales robadas o JWT falsificado | bcrypt, JWT firmado, secreto no por defecto en producción |
| Tampering | Modificar una evaluación ajena | Filtro por tenant y usuario; 404 si no es propia |
| Repudiation | Negar un cambio de checklist | Persistencia en base de datos; no hay diario de auditoría formal |
| Information disclosure | Stack traces o evaluaciones cruzadas | Errores genéricos en login; 404 de aislamiento; cabeceras |
| Denial of service | Fuerza bruta de login | Rate limit en memoria por IP y ruta |
| Elevation of privilege | Acceder sin token | Rutas GDPR exigen Bearer; 401 si falta |

No hay roles internos. El modelo es un usuario por tenant de alta.

### 7.2 Secretos

Las variables reales viven en `.env`, excluido por `.gitignore`. `.env.example` contiene valores ficticios, incluido el secreto de desarrollo `change-me-in-production`. En `REGCHECK_ENVIRONMENT=production` el arranque falla si el secreto JWT sigue siendo el valor por defecto o está vacío.

La cuenta demo y su contraseña están documentadas a propósito para la evaluación académica. No son un secreto de producción. En un despliegue real hay que desactivar `REGCHECK_SEED_DEMO_USER` y rotar secretos.

Un barrido del árbol versionado no encontró `.env` ni ficheros `.db` trackeados.

### 7.3 Autenticación y autorización

1. Signup/login emiten un JWT HS256 con caducidad configurable (8 horas por defecto).
2. El frontend guarda el token en `sessionStorage` y lo envía como `Authorization: Bearer`.
3. `GET /api/v1/auth/me` y todas las rutas GDPR requieren token válido.
4. Las evaluaciones se leen y escriben con el par tenant/usuario del token.
5. Logout en el cliente borra el token; el servidor no mantiene lista de revocación.

Riesgo residual: un XSS podría leer `sessionStorage`. Mitigaciones: CSP en nginx, sin `dangerouslySetInnerHTML` de contenido de usuario, URLs de evidencia normalizadas.

### 7.4 Validación de entradas

Pydantic valida signup, login, perfil y evidencias. El perfil limita longitudes (`service_description` 2000, follow-ups 2000, `cloud_provider` 200). SQLModel parametriza las consultas. El frontend exige guardar la evaluación antes de editar ítems y no acepta evidencia vacía.

### 7.5 Cabeceras y rate limit

La API añade `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Permissions-Policy` restrictiva y `Cache-Control: no-store`.

nginx del frontend añade las mismas cabeceras de base y una CSP `default-src 'self'` con `connect-src 'self'`.

Login y signup están limitados por IP (`REGCHECK_AUTH_RATE_LIMIT_PER_MINUTE`, 20 por defecto). El exceso responde 429.

### 7.6 Dependencias

Frontend (`pnpm audit --prod`): sin vulnerabilidades conocidas tras subir i18next a 26.7.2.

Backend (`pip-audit -r backend/requirements.txt`, 19-12-2026): 17 avisos en 4 paquetes.

| Paquete | Versión | Situación |
|---------|---------|-----------|
| starlette | 0.46.2 | Arrastrado por FastAPI 0.115.12. Subir a Starlette 1.x exige un salto de FastAPI no validado en esta entrega |
| python-jose | 3.4.0 | Sin versión corregida publicada en el aviso |
| ecdsa | 0.19.2 | Dependencia de python-jose; sin arreglo aplicable aquí |
| pyasn1 | 0.4.8 | python-jose exige `pyasn1<0.5.0`; no se puede subir a 0.6.x sin cambiar de librería JWT |

Mitigación prevista: sustituir python-jose por PyJWT y planificar la actualización de FastAPI. Mientras tanto el servicio no expone verificación de tokens de terceros ni parsing ASN.1 de entrada de usuario.

### 7.7 Controles que ya existían y se mantienen

- Hash bcrypt en signup; nunca se almacena la contraseña en claro.
- Política de contraseña en el alta.
- Caducidad del JWT.
- CORS con lista de orígenes; `allow_credentials=False` porque el token va en cabecera.
- Contenedor backend con usuario no root.
- Aislamiento por tenant y por usuario creador.
- Mensaje de login que no revela si el correo existe.

### 7.8 Superficie de ataque de la demo local

La demo corre en `localhost`. Eso reduce la exposición, pero no elimina el riesgo si alguien reutiliza el mismo Compose en una red compartida con el secreto de ejemplo y la cuenta demo activa. El README y este anexo indican cambiar secretos y desactivar el seed fuera de la evaluación.

El proxy nginx del frontend solo reenvía `/api/`. El navegador de producción no habla con el puerto 8000 directamente, lo que simplifica CORS. En desarrollo Vite sí llama a `VITE_API_BASE_URL`.

### 7.9 Datos personales

Se tratan: nombre, apellidos, correo, nombre de empresa, y el perfil operativo que el usuario introduce. Finalidad: autenticar y generar la evaluación. Conservación: mientras exista la cuenta y sus evaluaciones; no hay borrado de cuenta ni retención automática. Protección: hash bcrypt, aislamiento por usuario, transporte local HTTP en la demo (HTTPS quedaría a cargo del proxy de producción).

Las pruebas y capturas usan datos ficticios (`demo@example.com`, «SOC monitoring with cloud workloads»). No se usan datos personales reales de terceros.

RegCheck no sube ficheros de evidencia. Solo guarda metadatos y URLs, lo que reduce el riesgo de malware pero debilita la prueba de auditoría.

---

## 8. Pruebas y evidencias

### 8.1 Estrategia

Hay pruebas automatizadas de API (`make test` en el backend) y comprobaciones manuales de UI. El CI del frontend ejecuta typecheck, lint y build. El CI del backend ejecuta compile, pylint y pytest. `pip-audit` y `pnpm audit` se registran; el job de auditoría no bloquea el pipeline si hay CVEs residuales documentados.

El 19-12-2026: `12 passed` en pytest, pylint 10.00/10, typecheck y lint del frontend en verde, build de producción correcto. El 22-12-2026 el backend pasó `15` tests, incluidos los de URL PostgreSQL de Railway. El frontend `make ci` y el build Docker de producción también pasaron.

### 8.2 Plan de pruebas

| ID | Requisito | Pasos | Esperado | Obtenido | Estado |
|----|-----------|-------|----------|----------|--------|
| PR-01 | RF-02 | Signup + login + `/auth/me` | 201/200 y perfil | Igual | Superada |
| PR-02 | RF-02 | Login con contraseña incorrecta | 401 y mensaje genérico | `Invalid email or password.` | Superada |
| PR-03 | RF-02 | Signup con contraseña `short` | 422 | 422 | Superada |
| PR-04 | RNF-04 | `GET /gdpr/rule-selector` sin token | 401 | 401 | Superada |
| PR-05 | RF-03/RF-04 | Selector autenticado | Sin ISO 27001; frameworks = `[gdpr]` | Igual | Superada |
| PR-06 | RF-04/RF-06 | Crear evaluación SOC+cloud+dev con follow-ups | Recomendaciones y campos persistidos | Cloud, DevSecOps, IR; `cloud_provider=AWS` | Superada |
| PR-07 | RF-05 | Inspeccionar ítems | Acción concreta y petición de evidencia | Presentes | Superada |
| PR-08 | RF-07/RF-08/RF-09 | PATCH estado `done` + evidencia; GET historial | done_items=1; evidencia presente | Igual; score > 0 | Superada |
| PR-09 | RNF-04 | GET de evaluación ajena y de id inexistente | 404 | 404 | Superada |
| PR-10 | RF-10 | Export CSV, Markdown, PDF | 200; PDF empieza por `%PDF` | Igual; Markdown incluye follow-up | Superada |
| PR-11 | RNF-04 | Arranque production con secreto por defecto | RuntimeError | Error que nombra `REGCHECK_JWT_SECRET_KEY` | Superada |
| PR-12 | RNF-04 | 3 logins con límite 2/minuto | 429 en el tercero | 429 | Superada |
| PR-13 | RNF-04 | Cabeceras de `/health` | `nosniff` y resto | Presentes | Superada |
| PR-14 | RF-01 | Abrir panel tras login demo | Métricas = última evaluación | Recaptura 22-12: 18 %, 2/11, 1 guardada | Superada |
| PR-15 | RF-06/RF-07 | Reabrir evaluación guardada | Follow-ups y 4 reglas visibles | Persistidos | Superada |
| PR-16 | RNF-05 | Cambiar idioma a español | UI traducida | Panel y login en ES | Superada |
| PR-17 | RNF-01 | Leer README y `.env.example` | Pasos, puertos, demo | Documentado | Superada (revisión) |
| PR-18 | RNF-06 | Revisar `docker-compose.fullstack.yml` | Postgres + API + frontend | Presente | Superada (revisión) |
| PR-19 | RNF-08 | Informe de mayo §24 | Roadmap presente | Presente | Superada (revisión) |
| PR-20 | RNF-03 | Abrir URLs Railway | Servicio accesible o justificado | Frontend 200; API y `/api` 502 el 22-12-2026; demo local justificada | Superada con observación |
| PR-21 | RNF-02 | Comprobar tag `v1.0-practica3` | Tag en ambos repos | Tag en frontend `3f72071` y backend `4b6eab0` | Superada |
| PR-22 | RNF-07 | Memoria + vídeo ≥10 min | Entregables completos | Memoria actualizada; vídeo no grabado | Pendiente |
| PR-23 | RNF-02 | Abrir repos en ventana no autenticada | Repos públicos legibles | Ambos GitHub públicos | Superada |

### 8.3 Evidencia de la sesión de UI del 19-12-2026

| Paso | Resultado observado |
|------|---------------------|
| Login inválido | Mensaje `Invalid email or password.` |
| Login demo | Panel con usuario Demo Evaluator |
| Nueva evaluación | Editor de perfil abierto |
| ISO 27001 | No aparece en frameworks |
| Seguimiento | Tres preguntas visibles y rellenadas |
| Guardar | «Assessment saved» con 11 ítems |
| Recomendaciones API | Personal data, DevSecOps, cloud, SOC/IR |
| Follow-ups API | `AWS`, `Threat modeling in CI`, `SIEM with 24/7 on-call` |
| Estado | Primer ítem de datos personales pasa a DONE; historial 1 of 11 |
| Evidencia | Nota persistida y visible al reabrir |
| PDF | UI «Assessment exported as PDF.»; API `application/pdf` |
| Panel (19-12) | 4 reglas, 1/11, 1/8, 9 %, historial 1 |
| Panel (22-12, UI GRC) | 18 %, 6 alta prioridad pendiente, 2/11, 1 guardada |
| Idioma | Panel y login en español |
| Reabrir | Cuatro reglas, once ítems, follow-ups intactos |

### 8.4 Cómo repetir las pruebas automatizadas

```bash
cd regcheck-backend
make test
```

Los tests usan una base SQLite temporal y siembran la cuenta demo. Cubren autenticación, política de contraseña, aislamiento, exportación y controles de seguridad. No sustituyen el recorrido de UI, pero evitan regresiones en los contratos de la API.

### 8.5 Pruebas fallidas o con observación

Durante la verificación de UI se detectó que, tras guardar, el editor seguía mostrando solo la regla marcada a mano aunque la API persistía las recomendadas. También el panel ocultaba métricas fuera del editor. Ambos defectos se corrigieron el mismo día: la UI sincroniza las reglas persistidas y el panel lee el historial. PR-14 y PR-15 se repitieron después del arreglo.

PR-20 no invalida la demo local: el frontend público carga, pero la API desplegada no respondía el 22-12-2026. El flujo autenticado se demuestra en local o Docker.  
PR-22 depende de la grabación del vídeo.

No se ejecutó una instalación en una máquina virgen ajena al autor. El README está escrito para ese caso; la comprobación independiente sigue recomendada antes del envío.

### 8.6 Comprobación de enlaces del 22-12-2026

| Paso | Comando o acción | Esperado | Obtenido |
|------|------------------|----------|----------|
| Abrir frontend GitHub sin login | Navegador / `gh api repos/danielfdez17/regcheck` | Repo público | `private: false` |
| Abrir API GitHub sin login | `gh api repos/danielfdez17/regcheck-backend` | Repo público | `private: false` |
| Resolver la etiqueta frontend | `git rev-parse v1.0-practica3` | Coincide con `main` | `3f72071` |
| Resolver la etiqueta API | `git rev-parse v1.0-practica3` | Coincide con `main` | `4b6eab0` |
| GET aplicación | `curl -I https://regcheck-production.up.railway.app/` | 200 y HTML | 200 |
| GET salud de la API | `curl https://regcheck-backend-production.up.railway.app/api/v1/health` | 200 | 502 `Application failed to respond` |
| GET salud vía proxy | `curl https://regcheck-production.up.railway.app/api/v1/health` | 200 | 502 |
| Recorrido autenticado local | Login demo, panel, reabrir, evidencia | Flujo completo | Superado en `localhost:3001` el 22-12-2026 |

Esta comprobación no sustituye el vídeo. Sirve para que la memoria no afirme un despliegue público operativo mientras la API responde 502.

---

## 9. Matriz de trazabilidad

Los minutos de vídeo son los del guion. Deben sustituirse por los de la grabación real.

| Requisito | Descripción | Estado final | Implementación | Prueba | Evidencia |
|-----------|-------------|--------------|----------------|--------|-----------|
| RF-01 | Panel con métricas | Cumplido | `frontend/src/components/home-content.tsx`, `App.tsx` | PR-14 | Fig. 1 · Vídeo 04:15 |
| RF-02 | Registro y login | Cumplido | `backend/app/api/v1/auth.py`, `auth-page` | PR-01, PR-02 | Fig. 4–5 · Vídeo 03:30 |
| RF-03 | Contexto de empresa | Cumplido | sidebar + `CompanyProfileInput` | PR-05, PR-06 | Fig. 2 · Vídeo 04:45 |
| RF-04 | Recomendación GDPR | Cumplido | `backend/app/gdpr/catalog.py` | PR-06 | Fig. 2 · Vídeo 06:00 |
| RF-05 | Checklist priorizada | Cumplido | catálogo + playground | PR-07 | Fig. 6 · Vídeo 06:00 |
| RF-06 | Preguntas de seguimiento | Cumplido | campos de perfil + sidebar | PR-06, PR-15 | Fig. 2 · Vídeo 04:45 |
| RF-07 | Guardar y reabrir | Cumplido | `assessments.py` + dashboard | PR-08, PR-15 | Fig. 1 · Vídeo 07:00 |
| RF-08 | Estado de ítems | Cumplido | PATCH checklist item | PR-08 | Fig. 6 · Vídeo 07:00 |
| RF-09 | Metadatos de evidencia | Cumplido | `EvidenceEntry` en el snapshot | PR-08 | Fig. 6 · Vídeo 07:00 |
| RF-10 | Export CSV/MD/PDF | Cumplido | `backend/app/gdpr/export.py` | PR-10 | Vídeo 08:30 |
| RNF-01 | Instalación README | Cumplido | `README.md` de ambos repos | PR-17 | Anexo A |
| RNF-02 | Higiene GitHub | Cumplido | README, LICENSE, `.gitignore`, `.env.example`, tag `v1.0-practica3` | PR-21, PR-23 | https://github.com/danielfdez17/regcheck · https://github.com/danielfdez17/regcheck-backend |
| RNF-03 | Despliegue | Modificado | Local/Docker; URLs Railway publicadas | PR-20 | §4.2, §10 y portada |
| RNF-04 | Seguridad de producto | Cumplido | auth, `security.py`, validación | PR-04, PR-09, PR-11–13 | §7 · Vídeo 09:40 |
| RNF-05 | UI EN/ES | Cumplido | `frontend/src/i18n` | PR-16 | Fig. 1 · Vídeo 09:15 |
| RNF-06 | Docker | Cumplido | Compose por repo + fullstack | PR-18 | Anexo A |
| RNF-07 | Documentación | Parcial | Esta memoria + informe de mayo | PR-22 | Esta memoria; vídeo pendiente |
| RNF-08 | Roadmap P2 | Cumplido | `PROJECT-REPORT.md` §24 | PR-19 | Informe de mayo |

---

### 9.1 Cómo usar la matriz en la corrección

La matriz es el índice de la corrección. Para cada fila: leer el estado, abrir la ruta de implementación, repetir la prueba y contrastar la figura o el minuto del vídeo. Si el vídeo aún no está grabado, los minutos son los del guion y deben actualizarse antes del envío.

RNF-03 no se marca como cumplido en su forma original. Se marca como modificado y se remite a la justificación de la sección 4.2.

## 10. Limitaciones y trabajo futuro

### 10.1 Limitaciones actuales

- Hetzner no se completó. El frontend de Railway responde en https://regcheck-production.up.railway.app/, pero el 22-12-2026 la API `https://regcheck-backend-production.up.railway.app/` y el proxy `/api` devolvían 502. El flujo autenticado público no está operativo.
- El campo de proveedor cloud de la UI es demasiado estrecho; el valor `AWS` sí persiste.
- El catálogo de checklist está en inglés aunque la UI sea bilingüe.
- Las evidencias son metadatos y URLs, no ficheros.
- El JWT vive en `sessionStorage`.
- El rate limit es en memoria y no sobrevive a varios workers.
- Quedan CVEs de dependencias transitivas sin arreglo compatible.
- No hay verificación de correo, reset de contraseña, MFA ni roles internos.
- El scoring es el porcentaje de ítems hechos, no un modelo de madurez.
- Las reglas recomendadas se vuelven a fusionar al guardar; el usuario no puede dejar fuera una regla recomendada.
- SQLite en desarrollo y Postgres en Docker pueden divergir; Alembic está en dependencias pero el arranque usa `create_all`.
- El historial de Git es de un solo autor, coherente con un trabajo individual.
- El vídeo y el envío al campus no forman parte del código y siguen pendientes.

### 10.2 Trabajo futuro

Por orden: dejar operativa la API pública de Railway o un VPS HTTPS; ensanchar el campo de proveedor cloud; migrar JWT a PyJWT y actualizar FastAPI; cookies httpOnly; diario de auditoría; subida de evidencias; roles de tenant; catálogo traducido; módulos NIS2/ENS; asistente LLM. Esas mejoras no se abordaron en Practice 3 para no desplazar requisitos originales.

---

## 11. Reparto del trabajo

El grupo es una sola persona: Daniel Fernández. Coordinación, desarrollo, seguridad, pruebas y documentación recaen en el mismo autor. El historial de commits de un único autor es el esperado y no indica un reparto desigual dentro de un equipo.

Estimación de horas:

| Periodo | Trabajo | Horas |
|---------|---------|-------|
| Abril–mayo 2026 | Práctica 1 / MVP | 90 |
| 19 diciembre 2026 | Cierre Practice 3: requisitos, instalación, huecos, seguridad, pruebas, memoria | 14 |
| 20 diciembre 2026 | Interfaz GRC | 6 |
| 22 diciembre 2026 | Arranque Railway, etiquetas y revisión de la memoria | 4 |
| Pendiente | Grabación, vídeo y envío | 4 |
| **Total estimado** | | **118** |

Las horas de diciembre incluyen revisión, implementación y redacción asistida por IA. El autor debe poder explicar cualquier parte del producto.

---

## 12. Uso de herramientas de IA

Se usaron asistentes de IA como apoyo, no como autor del trabajo.

| Herramienta | Uso |
|-------------|-----|
| Cursor (agente de código) | Planificar Practice 3, implementar huecos, tests, README, memoria y guion |
| Cursor / Grok Build | Interfaz GRC, arreglo de arranque Railway, revisión de la memoria y recaptura de evidencias |
| Otros asistentes | No se declara uso adicional en esta recuperación |

La IA se usó para proponer cambios, generar código y redactar documentación. Las decisiones de alcance (no añadir LLM/DPIA/NIS2 hasta cerrar requisitos, ocultar ISO 27001, demo local, puntuación simple) siguen el enunciado y el informe de mayo. El autor revisó el producto en ejecución, las pruebas y esta memoria.

Cualquier fragmento generado debe poder explicarse en la corrección. Si una parte no se puede defender, se considerará no realizada.

---

## 13. Anexos

### Anexo A — Manual de instalación ampliado

**Requisitos previos:** Git; Docker Engine + plugin Compose, o Node.js 22 + pnpm 11 y Python 3.12.

**Clones:**

```text
parent/
  regcheck/
  regcheck-backend/
```

**Stack completo:**

```bash
cd regcheck
cp .env.example .env
make up-fullstack
```

**Parada:**

```bash
docker compose -f docker-compose.fullstack.yml down
```

**Desarrollo local:**

```bash
cd regcheck-backend && cp .env.example .env && make install && make dev
cd regcheck && cp .env.example .env && make install && make dev
```

**Pruebas:**

```bash
cd regcheck-backend && make test && make ci && make audit
cd regcheck && make ci && make audit
```

**Variables principales:** ver `.env.example` de cada repo. En producción: `REGCHECK_ENVIRONMENT=production`, secreto JWT propio, `REGCHECK_SEED_DEMO_USER=false`. Railway inyecta `DATABASE_URL`; la API la reescribe a `postgresql+psycopg://`. El contenedor escucha en `PORT`.

**Despliegue publicado el 22-12-2026:**

- Frontend: https://regcheck-production.up.railway.app/
- API: https://regcheck-backend-production.up.railway.app/
- Swagger: https://regcheck-backend-production.up.railway.app/api/docs

### Anexo B — Credenciales de prueba

| Campo | Valor |
|-------|-------|
| Email | `demo@example.com` |
| Contraseña | `DemoRegCheck1!` |
| Organización | RegCheck Demo Org |

La contraseña cumple la política de la aplicación. Es una cuenta de demostración académica.

### Anexo C — Glosario

| Término | Significado |
|---------|-------------|
| RGPD / GDPR | Reglamento General de Protección de Datos |
| RoPA | Registro de actividades de tratamiento |
| DSR | Solicitud de derechos del interesado |
| DPIA | Evaluación de impacto |
| JWT | Token de acceso |
| Tenant | Organización aislada en el modelo de datos |
| Checklist | Lista de controles accionables de una evaluación |
| Follow-up | Pregunta extra según el contexto operativo |

### Anexo D — Referencias

- Enunciado Práctica 3, Evolve Academy, Máster en Ciberseguridad & IA.
- Enunciado Práctica 1 / `practica_ciberseguridad_IA.pdf`.
- `docs/obsidian/PROJECT-REPORT.md` (22-05-2026).
- Repositorios https://github.com/danielfdez17/regcheck y https://github.com/danielfdez17/regcheck-backend, etiqueta `v1.0-practica3`.
- Despliegue: https://regcheck-production.up.railway.app/ y https://regcheck-backend-production.up.railway.app/.
- Reglamento (UE) 2016/679.
- Documentación FastAPI, React, OWASP ASVS (como guía de controles, no como certificación).

### Anexo E — Etiqueta de entrega

La versión evaluable es la etiqueta `v1.0-practica3`:

| Repositorio | Commit |
|-------------|--------|
| `regcheck` | `3f72071` |
| `regcheck-backend` | `4b6eab0` |

```bash
git fetch --tags
git checkout v1.0-practica3
```

### Anexo F — Enlaces para el comentario del campus

```text
Frontend: https://github.com/danielfdez17/regcheck  (tag v1.0-practica3)
Backend:  https://github.com/danielfdez17/regcheck-backend  (tag v1.0-practica3)
App:      https://regcheck-production.up.railway.app/
API:      https://regcheck-backend-production.up.railway.app/
Vídeo:    pendiente
```

El 22-12-2026 la aplicación frontend respondía y la API pública devolvía 502. Hasta que la API responda, la demo completa se hace en local o con `make up-fullstack`.
