# Validación y evidencias

| Comprobación | Cómo reproducirla | Qué permite afirmar |
| --- | --- | --- |
| Contrato HTTP | `npm ci` y `npm test` | Cinco casos comprueban la consulta del catálogo, aceptación de reseñas, validación de entrada, fallo de publicación y sondas con dependencias simuladas |
| Configuración declarativa | `node scripts/config.mjs`, luego `kubectl kustomize deploy/lab` y `kubectl kustomize deploy/dev` | Los perfiles se pueden ensamblar. La salida del laboratorio incluye un Secret y debe mantenerse local |
| Integración con servicios reales | Arrancar Compose y ejecutar `node scripts/integration.mjs` | Comprueba catálogo, dos envíos con la misma clave y lectura de la reseña persistida. Cada corrida de Actions conserva sus registros |
| Desempeño y alta disponibilidad | Medir en un clúster identificado, bajo una carga reproducible | Pendiente de mediciones propias. Registrar fecha, commit, recursos, concurrencia, duración, errores, solicitudes por segundo y p95 |

Las cinco pruebas HTTP y el render de los dos perfiles se ejecutaron durante la preparación del repositorio. El 30 de noviembre de 2026, la [ejecución 46367363595](https://github.com/EmirUc/EmirUc-sistemas-distribuidos-migracion-k3s/actions/runs/46367363595) completó la integración en un runner Ubuntu con Docker Compose. La prueba leyó productos, obtuvo dos respuestas 202 con la misma clave y encontró una reseña con esa clave en MongoDB a través de la API. La primera ejecución había devuelto HTTP 502 durante el arranque. La configuración validada espera a que RabbitMQ acepte conexiones y la API pase su sonda de disponibilidad antes de iniciar la web. En una reseña asíncrona conviene medir por separado el tiempo hasta recibir HTTP 202 y el tiempo hasta que la lectura devuelve la reseña.

[Historial de integración](https://github.com/EmirUc/EmirUc-sistemas-distribuidos-migracion-k3s/actions) · [Volver a la guía](Home.md)
