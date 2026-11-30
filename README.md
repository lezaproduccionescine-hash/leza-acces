
# LEZA VERIFICADOR

Sistema privado de verificación de originalidad de integrantes
de LEZA PRODUCCIONES.

## Tecnologías

- HTML5
- CSS3
- JavaScript
- API de LEZA SOCIOS

## API

https://leza-socios-api.lezafest.workers.dev/api/personas/

## Acceso

Para ingresar se consulta el código introducido.

Condiciones:

- persona.tipo === "equipo"
- persona.funcion === "dueño"

No se muestran los datos del usuario que inicia sesión.

## Verificación

Para verificar un integrante:

- Se consulta su código en la API.
- Se comprueba persona.tipo === "equipo".
- Si cumple, se muestra su información.

Información mostrada:

- Nombre
- Código
- Fotografía
- Función
- Fecha de registro

## Sesión

La autenticación se mantiene únicamente en memoria
durante la visita actual a la página.

Al recargar la página se solicita nuevamente el acceso.

## Publicación

El proyecto puede publicarse mediante GitHub Pages.

1. Crear un repositorio llamado leza-verificador.
2. Subir los cuatro archivos.
3. Entrar en Settings.
4. Abrir Pages.
5. Seleccionar Deploy from a branch.
6. Elegir la rama main y la carpeta root.
7. Guardar.

## Importante

La API debe permitir solicitudes CORS desde el dominio
donde se publique la web.

El acceso implementado es un control de interfaz.
Para una autenticación realmente privada se necesitaría
validación de sesiones en un servidor.
