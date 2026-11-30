# Estado de la migración

El laboratorio reproduce el flujo catálogo–caché–reseñas del parcial anterior con datos de ejemplo nuevos. El cambio central de esta etapa es separar la recepción HTTP de una reseña de su escritura definitiva. El cliente puede consultar posteriormente la reseña por producto. Al repetir una solicitud debe conservar el encabezado Idempotency-Key.

| Fase del plan | Disponible en el repositorio | Trabajo pendiente |
| --- | --- | --- |
| 0. Preparación | Imágenes de API, worker y web, configuración externa y sondas HTTP | Publicar y versionar imágenes en GHCR |
| 1. Infraestructura | Guía para crear un nodo local | Terraform, tres servidores con etcd, bloqueo de estado y bootstrap de Flux |
| 2. Kubernetes | Deployments, Services, PVC, Ingress, solicitudes y límites para el laboratorio | Operadores de datos, réplicas de alta disponibilidad, políticas de red, HPA, PDB y perfiles dev/prod |
| 3. Mensajería | RabbitMQ, confirmación del envío, cola quorum en un miembro, reintentos, DLQ e idempotencia en MongoDB | Tres miembros, refresco e invalidación por eventos y alertas |
| 4. CI/CD | Flujo de CI para pruebas HTTP, render de manifiestos y ensayo Compose; release por etiqueta con imágenes y SBOM | Verificar ejecución y publicación en GitHub; integrar escaneo y firma |
| 5. GitOps | Fuente Git y reconciliación declaradas en clusters/dev | Instalar Flux, configurar reconciliación, promoción y reversión |
| 6. Observabilidad | Sondas de aplicación y registros de errores | OpenTelemetry, LGTM, SLO y Nagios externo |
| 7. Seguridad | Credenciales generadas por instalación, proceso web y API sin privilegios de root | TLS, autenticación, controles de ingreso, Wazuh y gestión de secretos del clúster |
| 8. Validación y transición | Script funcional de consulta y persistencia | Despliegue, carga, respaldo/restauración, pérdida de nodo y cambio de tráfico |

## Límites del perfil local

Cada servicio de datos usa una sola instancia. Los volúmenes conservan las escrituras al recrear pods y el agente de almacenamiento del clúster debe poder aprovisionarlos. El perfil está pensado para datos de ensayo y acceso local. MongoDB y Redis operan en la red interna del laboratorio sin autenticación. La API y el worker se reinician si pierden el canal de RabbitMQ.

## Evidencia de desempeño pendiente

Para cada corrida registrar commit, perfil, nodos, memoria asignada, ruta consultada, duración, concurrencia, solicitudes exitosas y fallidas, solicitudes por segundo y latencia p95. Guardar la salida original junto a la interpretación e indicar si Redis estaba frío o caliente. Una respuesta 202 mide aceptación por el broker. El tiempo hasta que la reseña aparece en MongoDB requiere otra medición.
