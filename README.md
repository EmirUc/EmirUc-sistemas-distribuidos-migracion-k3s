# Catálogo del laboratorio · Sistemas Distribuidos

**Autor:** Emir Eduardo Uc Poot / 230300989

El catálogo muestra productos ordenados por precio y permite consultar y enviar reseñas. El proyecto retoma el contrato funcional del parcial 2. Contiene una implementación nueva de la API, la interfaz, el consumidor de eventos y los archivos de despliegue. Conserva Compose para desarrollo y ofrece un perfil K3s de un nodo para ensayar la migración en una computadora personal.

**[Abrir la wiki del proyecto](docs/wiki/Home.md)** · [Base del parcial 2](docs/wiki/Base-del-parcial-2.md) · [Arquitectura migrada](docs/wiki/Arquitectura-y-mensajeria.md)

## Del parcial 2 a la migración

En el parcial 2, el catálogo tenía tres capas. Nginx recibía la petición, la API decidía dónde buscar los datos y los motores de almacenamiento respondían según la operación. MariaDB guardaba el catálogo, Redis aceleraba la consulta de precios y MongoDB conservaba las reseñas. La primera entrega estudiaba también la disponibilidad mediante réplicas y balanceadores.

Esta segunda etapa conserva las operaciones que ve el usuario y cambia cómo se entrega una reseña. La API acepta la solicitud y RabbitMQ la conserva para que un proceso independiente la escriba en MongoDB. Así se puede observar por separado cuándo se recibe una petición y cuándo queda disponible para lectura.

| Operación | Recorrido en esta implementación | Dónde seguirlo |
| --- | --- | --- |
| Consultar precios | La API busca en Redis. Al faltar la entrada consulta MariaDB, ordena por precio y SKU, devuelve hasta diez productos y conserva el resultado 60 segundos. | [Implementación de datos](src/api.js) |
| Enviar una reseña | La API valida el texto y espera la confirmación del envío a la cola antes de responder HTTP 202. | [Rutas HTTP](src/http.js) y [configuración de RabbitMQ](src/broker.js) |
| Persistir una reseña | El consumidor identifica la reseña por SKU y clave de idempotencia. Si MongoDB falla, espera 250, 500 y 1000 ms entre intentos. Tras agotar el cuarto, la reseña pasa a la cola de fallos. | [Consumidor](src/worker.js) |
| Desplegar en el laboratorio | Compose reúne los servicios en una computadora. El perfil K3s describe los mismos componentes con Deployments, Services y volúmenes persistentes. | [Compose](compose.yaml) y [manifiestos base](deploy/base) |

## Evidencia de la implementación

La primera corrida de integración devolvió HTTP 502 al consultar el catálogo. Se ajustó el arranque para que la API espere al broker y la web espere a que la API pueda atender peticiones. En la corrida siguiente, GitHub Actions construyó las imágenes, levantó Compose y ejecutó la prueba desde la entrada web. El script consultó los precios, envió dos veces una reseña con la misma clave y encontró una sola reseña con esa clave al leerla por la API. [Prueba reproducible](scripts/integration.mjs) · [Registro de la ejecución exitosa](https://github.com/EmirUc/EmirUc-sistemas-distribuidos-migracion-k3s/actions/runs/46367363595)

En un runner de GitHub Actions se desplegó el catálogo en K3s de un nodo y se verificó el flujo de reseñas por Ingress. Con la caché precalentada se completaron 500 consultas de precios, concurrencia 10, cero fallos, 1553,38 solicitudes/s y p95 de 10 ms. [Registro de K3s y desempeño](https://github.com/EmirUc/EmirUc-sistemas-distribuidos-migracion-k3s/actions/runs/46446355197/job/141944712796) Queda pendiente validar tres servidores y la pérdida de un nodo. [Estado por fase](docs/migracion.md)

## Inicio

1. Con Node.js 22, ejecutar `npm ci` y `npm test`. Las pruebas HTTP usan dependencias simuladas.
2. Ejecutar `node scripts/config.mjs` para generar las credenciales locales. Guardar ambos archivos generados fuera de Git.
3. Cuando Docker esté disponible, ejecutar `docker compose up -d --build` y abrir http://localhost:8080. La primera inicialización descarga imágenes y crea los volúmenes.
4. Ejecutar `node scripts/integration.mjs` para consultar el catálogo, enviar una reseña dos veces con la misma clave y verificar su persistencia.
5. Para detener los servicios y conservar datos, ejecutar `docker compose down`.

## Flujo de una reseña

La web envía texto a la API. La API espera la confirmación de RabbitMQ antes de responder 202. El worker usa la combinación de SKU y clave como identificador único de MongoDB. Si una entrega se repite, conserva la primera reseña. Ante errores de persistencia, reintenta con esperas crecientes y deriva el mensaje a la cola de fallos después del cuarto intento. La lectura de productos usa Redis con caducidad de 60 segundos y recurre a MariaDB al faltar una entrada.

| Método | Ruta | Función |
| --- | --- | --- |
| GET | /api/products/cheapest | Hasta diez productos por precio ascendente |
| GET / POST | /api/products/{sku}/reviews | Consultar o enviar reseñas del producto |
| POST | /api/cache/clear | Invalidar la lista en Redis |
| GET | /healthz y /readyz | Sondas internas de la API |

[Implementación y alcance](docs/migracion.md) · [Ensayo en K3s](docs/laboratorio.md) · [Plan de la asignatura](https://github.com/tuxtter/distributedsystems/blob/main/PLATFORM-MIGRATION-PLAN.md)
