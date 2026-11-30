# Catálogo del laboratorio · Sistemas Distribuidos

**Responsable del repositorio:** Emir Eduardo Uc Poot · Universidad del Caribe

El catálogo muestra productos ordenados por precio y permite consultar y enviar reseñas. El proyecto retoma el contrato funcional del parcial 2. Contiene una implementación nueva de la API, la interfaz, el consumidor de eventos y los archivos de despliegue. Conserva Compose para desarrollo y ofrece un perfil K3s de un nodo para ensayar la migración en una computadora personal.

**[Abrir la wiki del proyecto](docs/wiki/Home.md)** · [Base del parcial 2](docs/wiki/Base-del-parcial-2.md) · [Arquitectura migrada](docs/wiki/Arquitectura-y-mensajeria.md)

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
