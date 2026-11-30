# Guía del catálogo distribuido

**Emir Eduardo Uc Poot · Sistemas Distribuidos · Universidad del Caribe**

El proyecto estudia dos operaciones con necesidades distintas. La consulta de precios debe responder enseguida y puede aprovechar una caché. Al registrar una reseña importa que el mensaje aceptado llegue a almacenamiento incluso cuando se interrumpe temporalmente el consumidor. La migración conserva la interfaz del catálogo y separa el trabajo de escritura mediante una cola.

## Resumen de la segunda etapa

El punto de partida es un catálogo de tres capas. La página web muestra precios y reseñas, la API atiende las solicitudes y los motores de datos conservan la información. El cambio más importante aparece al pulsar **Enviar reseña**. La API entrega el mensaje a RabbitMQ y devuelve HTTP 202 cuando el broker confirma que lo recibió. Después, el worker lo guarda en MongoDB. Si se vuelve a enviar la misma reseña para el mismo producto con la misma clave, se conserva una sola entrada.

| Entorno | Qué se preparó | Evidencia disponible |
| --- | --- | --- |
| Desarrollo con Compose | Web, API, worker, MariaDB, Redis, MongoDB y RabbitMQ. El arranque espera a que estén disponibles las dependencias. | La prueba de integración consultó precios, repitió el envío de una reseña y comprobó su lectura. [Registro en Actions](https://github.com/EmirUc/EmirUc-sistemas-distribuidos-migracion-k3s/actions/runs/46367363595) |
| Laboratorio K3s | Un perfil de un nodo con Services, Ingress, sondas, límites de recursos y volúmenes. | Despliegue, reseñas y carga de lectura verificados. [Registro de K3s y desempeño](https://github.com/EmirUc/EmirUc-sistemas-distribuidos-migracion-k3s/actions/runs/46446355197/job/141944712796) |
| Arquitectura objetivo | Tres servidores K3s con etcd y servicios replicados, según el plan de la asignatura. | Pendientes la pérdida de un servidor y el desempeño multinodo. |

**Cómo reproducir el caso central.** Desde la raíz, ejecutar `node scripts/config.mjs`, iniciar el entorno con `docker compose up -d --build` y ejecutar `node scripts/integration.mjs`. La consulta posterior al envío permite comprobar que el worker terminó la escritura. [Guía de operación](https://github.com/EmirUc/EmirUc-sistemas-distribuidos-migracion-k3s/blob/main/docs/wiki/Operacion.md) · [Prueba de integración](https://github.com/EmirUc/EmirUc-sistemas-distribuidos-migracion-k3s/blob/main/scripts/integration.mjs)

| Si quieres entender… | Página |
| --- | --- |
| Qué resolvía la entrega del parcial 2 y qué conserva este repositorio | [El catálogo de tres capas](Base-del-parcial-2.md) |
| Qué ocurre entre pulsar «Enviar reseña» y verla en pantalla | [Arquitectura de la migración](Arquitectura-y-mensajeria.md) |
| Cómo arrancar el perfil local y comprobar dónde está un fallo | [Operación del laboratorio](Operacion.md) |
| Qué se comprobó y qué falta para cerrar la entrega | [Validación y evidencias](Validacion.md) |

[Mapa de requisitos y estado de las fases 0–8](https://github.com/EmirUc/EmirUc-sistemas-distribuidos-migracion-k3s/blob/main/docs/migracion.md) · [Plan del profesor](https://github.com/tuxtter/distributedsystems/blob/main/PLATFORM-MIGRATION-PLAN.md)
