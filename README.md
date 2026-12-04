# API de productos

API REST de Spring Boot para administrar productos. Incluye una página web sencilla para consultar y gestionar los productos.

## Requisitos

- Java JDK 17 o superior.
- Maven instalado y disponible como `mvn` en la terminal.
- Git para clonar el repositorio.
- Un entorno de desarrollo, por ejemplo Visual Studio Code o IntelliJ IDEA.

## Descargar y abrir el proyecto

Clona el repositorio y entra en la carpeta del proyecto:

```bash
git clone https://github.com/proda1975/BackEnd_Java.git
cd BackEnd_Java
```

Abre la carpeta `BackEnd_Java` en el entorno de desarrollo. En Visual Studio Code, desde esa carpeta puedes ejecutar:

```bash
code .
```

En IntelliJ IDEA, selecciona **Open** y elige la carpeta que contiene `pom.xml`.

## Configuración del entorno y base de datos

La aplicación utiliza H2 en modo archivo; no hace falta instalar ni iniciar MySQL, Docker ni un servidor de base de datos independiente.

- URL: `jdbc:h2:file:./data/productos_db`
- Usuario: `sa`
- Contraseña: vacía
- Tabla: `productos`, creada o actualizada automáticamente por Hibernate al iniciar la aplicación.
- Archivo de datos: `data/productos_db.mv.db`, relativo a la carpeta del proyecto.

No se necesitan scripts SQL ni crear tablas manualmente. Si la carpeta `data` no existe, créala desde la raíz del proyecto antes de iniciar la aplicación:

```powershell
New-Item -ItemType Directory -Force data
```

En Linux o macOS:

```bash
mkdir -p data
```

La carpeta `data/` está excluida de Git; cada entorno crea y conserva su propia base de datos local.

## Iniciar la aplicación

Desde una terminal situada en la carpeta que contiene `pom.xml`, ejecuta:

```bash
mvn spring-boot:run
```

Espera el mensaje `Started ProductosApplication`. Mantén abierta la terminal mientras uses la aplicación. Para detenerla, pulsa `Ctrl+C`.

Abre `http://localhost:8080/` para usar la interfaz web. La lista se actualiza al crear o eliminar productos. También puedes abrir `http://localhost:8080/api/productos` para consultar la respuesta JSON de la API.

## Endpoints REST

La API usa la ruta base `/api/productos`. Para las operaciones `POST` y `PUT`, envía `Content-Type: application/json` y un cuerpo JSON.

| Método | Ruta | Descripción | Respuesta |
| --- | --- | --- | --- |
| `GET` | `/api/productos` | Lista todos los productos. | `200 OK` |
| `GET` | `/api/productos/{id}` | Consulta un producto por su ID. | `200 OK` o `404 Not Found` |
| `POST` | `/api/productos` | Crea un producto. | `201 Created` o `400 Bad Request` |
| `PUT` | `/api/productos/{id}` | Actualiza todos los campos de un producto. | `200 OK`, `400 Bad Request` o `404 Not Found` |
| `DELETE` | `/api/productos/{id}` | Elimina un producto. | `200 OK` o `404 Not Found` |

Ejemplo de cuerpo JSON para crear o actualizar un producto:

```json
{
  "nombre": "Teclado",
  "descripcion": "Teclado mecánico",
  "precio": 49.90,
  "stock": 12
}
```

El `id` se genera automáticamente. El nombre es obligatorio y admite hasta 120 caracteres; la descripción es opcional y admite hasta 500 caracteres. El precio es obligatorio, debe ser mayor que cero y admite hasta dos decimales. El stock es obligatorio y no puede ser negativo. Los errores de validación devuelven `400`; los productos inexistentes devuelven `404` con un objeto JSON que incluye estado, mensaje y ruta.
