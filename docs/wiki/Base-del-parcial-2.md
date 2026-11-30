# El catálogo de tres capas

En el parcial 2 el usuario podía consultar los productos de menor precio y registrar reseñas desde una página web. La presentación enviaba las solicitudes a una API Node.js. MariaDB conservaba los productos, MongoDB almacenaba las reseñas y Redis aceleraba las consultas repetidas. El laboratorio de referencia usaba Docker Compose, múltiples instancias web y API, balanceadores HAProxy, direcciones virtuales con Keepalived y supervisión externa con Nagios.

| Componente | Papel en la primera etapa | Implementación en este repositorio |
| --- | --- | --- |
| Página del catálogo | Presentar precios y reseñas | Nginx sirve una interfaz nueva con datos de material de laboratorio |
| API | Consultar productos y escribir reseñas | Conserva las rutas principales; publica la escritura en RabbitMQ |
| Datos | Galera, MongoDB replicado y Redis con Sentinel | El perfil individual arranca una instancia por motor y volúmenes para SQL, MongoDB y RabbitMQ |
| Entrada y distribución | HAProxy, comprobaciones de salud y VIP | El perfil K3s declara Services, sondas de API e Ingress Traefik |

La implementación actual reconstruye el comportamiento del catálogo. Los archivos de Compose de este repositorio ya incorporan el worker y RabbitMQ. Las mediciones y la topología completa de la entrega anterior pertenecen a su entorno original.

[Volver a la guía](Home.md)
