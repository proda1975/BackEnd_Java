# API de productos

API REST de Spring Boot para administrar productos. Usa H2 en modo archivo, por lo que no requiere instalar ni ejecutar MySQL o Docker. Los datos se guardan en `data/productos_db.mv.db` y permanecen después de reiniciar la aplicación.

## Requisitos y ejecución

- Java 17 o superior
- Maven

Desde esta carpeta, ejecutar:

```bash
mvn spring-boot:run
```

Hibernate crea o actualiza la tabla `productos` al iniciar la aplicación.

## Uso de la aplicación

1. Abre una terminal en la carpeta del proyecto, donde está `pom.xml`.
2. Inicia la aplicación:

   ```bash
   mvn spring-boot:run
   ```

3. Espera el mensaje `Started ProductosApplication` y abre `http://localhost:8080/` en el navegador. Mantén abierta la terminal mientras uses la aplicación.

La página muestra los productos existentes y permite:

- **Crear:** completa el nombre, precio y stock; la descripción es opcional. Pulsa **Guardar producto**.
- **Editar:** pulsa **Editar** en la fila del producto, cambia sus datos y pulsa **Guardar cambios**. El formulario envía todos los campos.
- **Eliminar:** pulsa **Eliminar** y confirma la acción.
- **Consultar:** la lista se actualiza al guardar o eliminar. También puedes abrir `http://localhost:8080/api/productos` para consultar la respuesta JSON de la API.

El nombre es obligatorio, el precio debe ser mayor que cero y el stock no puede ser negativo. Los productos se guardan en H2 y permanecen después de detener y volver a iniciar la aplicación. Para detenerla, vuelve a la terminal y pulsa `Ctrl+C`.

## Endpoints

| Método | Ruta | Respuesta |
| --- | --- | --- |
| GET | `/api/productos` | `200 OK`, lista de productos |
| GET | `/api/productos/{id}` | `200 OK` o `404 Not Found` |
| POST | `/api/productos` | `201 Created` o `400 Bad Request` |
| PUT | `/api/productos/{id}` | `200 OK`, `404 Not Found` o `400 Bad Request` |
| DELETE | `/api/productos/{id}` | `200 OK` o `404 Not Found` |

El cuerpo de POST y PUT debe ser JSON. `nombre` es obligatorio (máximo 120 caracteres), `precio` debe ser mayor que cero y `stock` no puede ser negativo. `descripcion` es opcional (máximo 500 caracteres).

Ejemplo:

```json
{
  "nombre": "Teclado",
  "descripcion": "Teclado mecánico",
  "precio": 49.90,
  "stock": 12
}
```

Los errores de validación devuelven `400` y los productos inexistentes devuelven `404` con un objeto JSON que incluye estado, mensaje y ruta.
