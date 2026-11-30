# Estado de la migración

El laboratorio reproduce el flujo catálogo–caché–reseñas del parcial anterior con datos de ejemplo nuevos. El cambio central de esta etapa es separar la recepción HTTP de una reseña de su escritura definitiva. El cliente puede consultar posteriormente la reseña por producto. Al repetir una solicitud debe conservar el encabezado Idempotency-Key.

| Fase | Avance y evidencia | Alcance por completar |
| --- | --- | --- |
| 0. Preparación | **Validado en CI.** Se construyeron las imágenes de la aplicación y la web, se generó la configuración y pasaron las pruebas de las sondas HTTP. | Publicar las imágenes en GHCR y verificar sus etiquetas. |
| 1. Infraestructura | **Clúster de laboratorio creado.** k3d inició un servidor K3s y el nodo alcanzó Ready. | Aprovisionar tres servidores con etcd mediante Terraform, gestionar el estado remoto e instalar Flux desde Terraform. |
| 2. Kubernetes | **Despliegue verificado en un nodo.** Siete pods disponibles, tres PVC vinculados y acceso a la aplicación por Traefik. | Operadores, réplicas de datos, políticas de red, escalado y presupuestos de interrupción; preparar producción. |
| 3. Mensajería | **Flujo de reseñas validado.** La API publica en RabbitMQ, el worker consume y MongoDB conserva una sola reseña para dos envíos con la misma clave. Reintentos y cola de fallos están implementados; su comportamiento ante fallos requiere un ensayo específico. | Tres miembros del broker, eventos de caché y alertas. |
| 4. CI/CD | **Integración continua ejecutada.** GitHub Actions instaló dependencias, probó la API y construyó y levantó el catálogo. La publicación por etiqueta y el SBOM están configurados. | Validar la publicación de una versión, añadir escaneo y firma. |
| 5. GitOps | **Configuración de desarrollo versionada.** Flux tiene declarados el origen Git, la rama, el directorio de despliegue y el intervalo de reconciliación. | Comprobar reconciliación, promoción y reversión en un clúster con Flux. |
| 6. Observabilidad | **Comprobaciones básicas verificadas.** Las pruebas distinguen una API viva de una API lista para atender solicitudes. Compose usa la disponibilidad para ordenar el arranque. | Instrumentar trazas, métricas y alertas con OTel/LGTM; definir SLO y supervisión externa. |
| 7. Seguridad | **Controles básicos implementados.** Credenciales de laboratorio generadas por instalación; API, worker y web tienen controles de ejecución sin privilegios en los manifiestos. | TLS, autenticación, Wazuh, control del tráfico y gestión de secretos para producción. |
| 8. Validación y transición | **Pruebas funcionales y de carga ejecutadas.** Se comprobó la persistencia de reseñas y se midieron 500 lecturas de precios vía Ingress. | Medir el flujo asíncrono bajo carga; probar respaldo/restauración, pérdida de servidor y transición de tráfico. |

## Límites del perfil local

Cada servicio de datos usa una sola instancia. Los volúmenes conservan las escrituras al recrear pods y el agente de almacenamiento del clúster debe poder aprovisionarlos. El perfil está pensado para datos de ensayo y acceso local. MongoDB y Redis operan en la red interna del laboratorio sin autenticación. La API y el worker se reinician si pierden el canal de RabbitMQ.

## Resultados de desempeño del laboratorio

En un runner de GitHub Actions se desplegó el catálogo en K3s de un nodo y se verificó el flujo de reseñas por Ingress. Con la caché precalentada se completaron 500 consultas de precios, concurrencia 10, cero fallos, 1553,38 solicitudes/s y p95 de 10 ms. [Registro de K3s y desempeño](https://github.com/EmirUc/EmirUc-sistemas-distribuidos-migracion-k3s/actions/runs/46446355197/job/141944712796)

ApacheBench solicitó `GET /api/products/cheapest` a través de Traefik con conexiones persistentes. La muestra duró 0,322 s. El generador de carga y k3d compartieron un runner Ubuntu con 4 CPU lógicas y 15 983 MiB de RAM total. Corresponde a una corrida breve de lectura en condiciones de laboratorio. El tiempo de escritura de una reseña, la capacidad sostenida y el comportamiento ante pérdida de nodo requieren ensayos separados.

Durante el arranque la API registró dos reinicios y el worker tres; los siete pods llegaron a Running antes de la prueba funcional. El ensayo utilizó K3s v1.31.5+k3s1 y el commit `2951ec5`. [Flujo reproducible](../.github/workflows/ensayo-k3s.yml) · [Integración anterior en Compose](https://github.com/EmirUc/EmirUc-sistemas-distribuidos-migracion-k3s/actions/runs/46367363595)
