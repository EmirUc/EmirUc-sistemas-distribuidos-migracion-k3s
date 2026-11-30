# Arquitectura y mensajería

~~~mermaid
flowchart TD
  web["Web Nginx"] --> api["API Node.js"]
  api -->|Consultar precios| cache["Redis"]
  api -->|Buscar precios al faltar caché| sql["MariaDB"]
  api -->|Consultar reseñas| mongo["MongoDB"]
  api -->|Publicar reseña| queue["RabbitMQ"]
  queue --> worker["Worker"]
  worker -->|Guardar por SKU y clave| mongo
~~~

**Consulta de precios.** La API busca la lista en Redis. Si falta o la caché está temporalmente indisponible, consulta los diez primeros productos por precio y SKU en MariaDB. La entrada en caché caduca a los 60 segundos.

**Escritura de reseñas.** La API valida el texto, admite una clave de idempotencia y espera la confirmación de RabbitMQ. Un HTTP 202 indica que el broker aceptó la publicación. El worker usa una clave única por producto y solicitud para conservar una sola reseña al procesar entregas repetidas. Confirma la entrega después de escribir en MongoDB. Los mensajes inválidos y los que agotan los cuatro intentos de persistencia terminan en la cola de fallos.

**Decisión para el equipo individual.** El perfil de laboratorio usa un solo nodo y limita los recursos por contenedor. Sirve para recorrer el flujo completo y observar la recuperación de procesos. La tolerancia a la pérdida de un servidor requiere la topología de tres servidores y pruebas adicionales.

[Volver a la guía](Home.md)
