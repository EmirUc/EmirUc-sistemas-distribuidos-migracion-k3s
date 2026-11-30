# Operación del laboratorio

Desde la raíz del proyecto, con Node.js 22, ejecutar `npm ci`, `npm test` y `node scripts/config.mjs`. El último comando genera credenciales locales y permite que Compose y Kustomize las carguen. Git ignora los archivos de credenciales.

| Entorno | Inicio | Comprobación |
| --- | --- | --- |
| Docker Compose | `docker compose up -d --build` | Abrir http://localhost:8080 y ejecutar `node scripts/integration.mjs` |
| K3s local con k3d | Construir e importar las imágenes, aplicar el perfil de laboratorio y abrir un port-forward según la guía enlazada | Consultar pods y volúmenes. Con el puerto 8080 disponible, ejecutar la misma prueba funcional |
| GitOps de desarrollo | Publicar las imágenes, instalar Flux y preparar el Secret de aplicación | Verificar que Flux puede leer el repositorio y que la reconciliación apunta a la revisión esperada |

**Si el catálogo tarda en aparecer**, consultar `docker compose ps` y `docker compose logs api db broker`. En el primer arranque MariaDB debe crear las tablas y RabbitMQ debe aceptar conexiones. **Si la API devuelve 202 y la reseña tarda en aparecer**, examinar `docker compose logs worker mongo` y comprobar la cola de mensajes fallidos.

[Procedimiento de K3s](https://github.com/EmirUc/EmirUc-sistemas-distribuidos-migracion-k3s/blob/main/docs/laboratorio.md) · [Volver a la guía](Home.md)
