# Ensayo de un nodo

Requisitos para este ensayo: Docker con contenedores Linux, Node.js 22, k3d y kubectl. Se puede posponer esta etapa hasta disponer de memoria. El contexto de los comandos se especifica para aplicar los archivos al clúster de práctica.

1. Desde la raíz generar la configuración con `node scripts/config.mjs`.
2. Construir las imágenes con `docker compose build`. Si los servicios de Compose están activos, detenerlos con `docker compose down` para liberar memoria.
3. Crear el clúster con `k3d cluster create catalogo --servers 1 --agents 0`.
4. Importar las imágenes locales con `k3d image import catalogo-api:0.1.0 catalogo-web:0.1.0 -c catalogo`.
5. Aplicar los manifiestos con `kubectl --context k3d-catalogo apply -k deploy/lab`.
6. Consultar `kubectl --context k3d-catalogo get pods,pvc,svc,ingress`. Revisar los eventos con `kubectl --context k3d-catalogo get events --sort-by=.lastTimestamp` si un PVC queda pendiente o un pod se reinicia.
7. Cuando la API y la web estén listas, ejecutar `kubectl --context k3d-catalogo port-forward svc/web 8080:8080`. Abrir http://localhost:8080 y, en otra terminal, ejecutar `node scripts/integration.mjs`. Este acceso prueba la aplicación por port-forward; el Ingress requiere una comprobación separada.
8. Cerrar el port-forward y usar `k3d cluster stop catalogo` para liberar memoria conservando el clúster. Para reanudar usar `k3d cluster start catalogo`.

Los manifiestos esperan el provisionador local de almacenamiento de K3s y crean los recursos en el namespace del contexto (default en un clúster nuevo). El SQL inicial se aplica en el primer arranque con volumen vacío. Conservar las claves si se reusan volúmenes. Al investigar una caída, revisar primero `kubectl --context k3d-catalogo logs deployment/api --previous` y los eventos antes de modificar recursos.

## Ensayo posterior de GitOps

El perfil `deploy/dev` consume imágenes GHCR. El workflow de release se activa al publicar una etiqueta semántica como `v0.1.0`. Antes de aplicar este perfil, confirmar que ambas imágenes están publicadas y accesibles al clúster. Para imágenes privadas configurar un imagePullSecret. Usar un clúster de ensayo separado del perfil local, instalar los controladores de Flux y crear el Secret de aplicación con `kubectl create secret generic catalogo-local --from-env-file=deploy/lab/credentials.env` en el namespace default del contexto elegido. Aplicar `clusters/dev/catalogo.yaml` en ese clúster y revisar `flux get sources git -A` y `flux get kustomizations -A`. Si el repositorio es privado, proporcionar a Flux una credencial de lectura mediante spec.secretRef del GitRepository. Comprobar que la URL y las etiquetas coinciden con el repositorio y la versión publicados.
