# Guía del catálogo distribuido

**Emir Eduardo Uc Poot · Sistemas Distribuidos · Universidad del Caribe**

El proyecto estudia dos operaciones con necesidades distintas. La consulta de precios debe responder enseguida y puede aprovechar una caché. Al registrar una reseña importa que el mensaje aceptado llegue a almacenamiento incluso cuando se interrumpe temporalmente el consumidor. La migración conserva la interfaz del catálogo y separa el trabajo de escritura mediante una cola.

| Si quieres entender… | Página |
| --- | --- |
| Qué resolvía la entrega del parcial 2 y qué conserva este repositorio | [El catálogo de tres capas](Base-del-parcial-2.md) |
| Qué ocurre entre pulsar «Enviar reseña» y verla en pantalla | [Arquitectura de la migración](Arquitectura-y-mensajeria.md) |
| Cómo arrancar el perfil local y comprobar dónde está un fallo | [Operación del laboratorio](Operacion.md) |
| Qué se comprobó y qué falta para cerrar la entrega | [Validación y evidencias](Validacion.md) |

[Mapa de requisitos y estado de las fases 0–8](https://github.com/EmirUc/EmirUc-sistemas-distribuidos-migracion-k3s/blob/main/docs/migracion.md) · [Plan del profesor](https://github.com/tuxtter/distributedsystems/blob/main/PLATFORM-MIGRATION-PLAN.md)
