# Requirements Document

## Introduction

Sistema de gestión de inventario para una tienda, construido con Next.js 16 (App Router). La aplicación permite administrar productos mediante una API REST con almacenamiento en memoria y una interfaz web que muestra el estado del inventario, resaltando visualmente los productos con stock bajo.

## Glossary

- **Sistema_API**: Conjunto de Route Handlers de Next.js que exponen los endpoints REST para la gestión de productos.
- **Almacén_Memoria**: Estructura de datos en memoria (Map o array) en `lib/store.ts` que persiste los productos durante la ejecución de la aplicación.
- **Producto**: Entidad con los campos id, name, category, price, stock, minStock y createdAt.
- **Stock_Bajo**: Condición en la que el campo `stock` de un Producto es menor que su campo `minStock`.
- **Interfaz_Web**: Páginas de Next.js renderizadas en el navegador que permiten visualizar y gestionar el inventario.
- **ApiResponse**: Formato estándar de respuesta con los campos `success`, `data` y `error`.
- **Validador**: Lógica de validación ejecutada en cada Route Handler antes de procesar la solicitud.

## Requirements

### Requirement 1: Crear producto

**User Story:** Como administrador de la tienda, quiero agregar nuevos productos al inventario, para mantener el catálogo actualizado.

#### Acceptance Criteria

1. WHEN el Sistema_API recibe una solicitud POST en `/api/products` con campos válidos (name, category, price, stock, minStock), THE Sistema_API SHALL crear un Producto con un id generado por `crypto.randomUUID()`, un campo createdAt con la fecha actual en formato ISO 8601, y retornar el Producto creado con código de estado 201
2. WHEN el Sistema_API recibe una solicitud POST en `/api/products` con el campo name vacío, ausente o con longitud mayor a 100 caracteres, THE Validador SHALL retornar un ApiResponse con success en false, un mensaje de error indicando que el campo name es inválido, y código de estado 400
3. WHEN el Sistema_API recibe una solicitud POST en `/api/products` con el campo category vacío, ausente o con longitud mayor a 50 caracteres, THE Validador SHALL retornar un ApiResponse con success en false, un mensaje de error indicando que el campo category es inválido, y código de estado 400
4. WHEN el Sistema_API recibe una solicitud POST en `/api/products` con price menor o igual a 0, no numérico o mayor a 99999999, THE Validador SHALL retornar un ApiResponse con success en false, un mensaje de error indicando que el campo price es inválido, y código de estado 400
5. WHEN el Sistema_API recibe una solicitud POST en `/api/products` con stock menor a 0, no numérico o mayor a 99999999, THE Validador SHALL retornar un ApiResponse con success en false, un mensaje de error indicando que el campo stock es inválido, y código de estado 400
6. WHEN el Sistema_API recibe una solicitud POST en `/api/products` con minStock menor o igual a 0, no numérico o mayor a 99999999, THE Validador SHALL retornar un ApiResponse con success en false, un mensaje de error indicando que el campo minStock es inválido, y código de estado 400
7. IF el Sistema_API recibe una solicitud POST en `/api/products` con un cuerpo que no es JSON válido o con un cuerpo ausente, THEN THE Validador SHALL retornar un ApiResponse con success en false, un mensaje de error indicando que el cuerpo de la solicitud es inválido, y código de estado 400

### Requirement 2: Obtener todos los productos

**User Story:** Como administrador de la tienda, quiero ver la lista completa de productos, para conocer el estado actual del inventario.

#### Acceptance Criteria

1. WHEN el Sistema_API recibe una solicitud GET en `/api/products`, THE Sistema_API SHALL retornar un ApiResponse con success en true, data conteniendo un array JSON con todos los productos almacenados en el Almacén_Memoria (cada elemento incluyendo los campos id, name, category, price, stock, minStock y createdAt), con Content-Type `application/json` y código de estado 200
2. IF el Almacén_Memoria está vacío, WHEN el Sistema_API recibe una solicitud GET en `/api/products`, THEN THE Sistema_API SHALL retornar un ApiResponse con success en true y data conteniendo un array vacío con código de estado 200
3. WHEN el Sistema_API recibe una solicitud GET en `/api/products` y existen múltiples productos en el Almacén_Memoria, THE Sistema_API SHALL retornar los productos ordenados por fecha de creación (createdAt) descendente, donde el producto más reciente aparece primero

### Requirement 3: Obtener un producto por ID

**User Story:** Como administrador de la tienda, quiero consultar los detalles de un producto específico, para verificar su información actual.

#### Acceptance Criteria

1. WHEN el Sistema_API recibe una solicitud GET en `/api/products/[id]` con un id existente, THE Sistema_API SHALL retornar un ApiResponse con success en true y data conteniendo el Producto correspondiente (id, name, category, price, stock, minStock, createdAt) con código de estado 200
2. IF el Sistema_API recibe una solicitud GET en `/api/products/[id]` con un id que no corresponde a ningún producto almacenado, THEN THE Sistema_API SHALL retornar un ApiResponse con success en false, un mensaje de error indicando que el producto no fue encontrado y código de estado 404
3. IF el Sistema_API recibe una solicitud GET en `/api/products/[id]` donde el parámetro id no es un UUID válido, THEN THE Sistema_API SHALL retornar un ApiResponse con success en false, un mensaje de error indicando que el formato del id es inválido y código de estado 400

### Requirement 4: Actualizar producto

**User Story:** Como administrador de la tienda, quiero actualizar la información de un producto existente, para corregir datos o modificar el stock.

#### Acceptance Criteria

1. WHEN el Sistema_API recibe una solicitud PUT en `/api/products/[id]` con un id existente y campos válidos, THE Sistema_API SHALL actualizar únicamente los campos proporcionados en el cuerpo de la solicitud, preservar los campos no incluidos con sus valores actuales, y retornar el Producto actualizado completo en un ApiResponse con success en true y código de estado 200
2. WHEN el Sistema_API recibe una solicitud PUT en `/api/products/[id]` con un id inexistente, THE Sistema_API SHALL retornar un ApiResponse con success en false, un mensaje de error indicando que el producto no fue encontrado y código de estado 404
3. WHEN el Sistema_API recibe una solicitud PUT en `/api/products/[id]` con price menor o igual a 0, no numérico o mayor a 99999999, THE Validador SHALL retornar un ApiResponse con success en false, un mensaje de error descriptivo y código de estado 400
4. WHEN el Sistema_API recibe una solicitud PUT en `/api/products/[id]` con stock menor a 0, no numérico o mayor a 99999999, THE Validador SHALL retornar un ApiResponse con success en false, un mensaje de error descriptivo y código de estado 400
5. WHEN el Sistema_API recibe una solicitud PUT en `/api/products/[id]` con minStock menor o igual a 0, no numérico o mayor a 99999999, THE Validador SHALL retornar un ApiResponse con success en false, un mensaje de error descriptivo y código de estado 400
6. THE Sistema_API SHALL preservar los campos id y createdAt del Producto original durante una operación de actualización, ignorando cualquier valor proporcionado para estos campos en el cuerpo de la solicitud
7. IF el Sistema_API recibe una solicitud PUT en `/api/products/[id]` con name proporcionado pero vacío o con longitud mayor a 100 caracteres, THEN THE Validador SHALL retornar un ApiResponse con success en false, un mensaje de error descriptivo y código de estado 400
8. IF el Sistema_API recibe una solicitud PUT en `/api/products/[id]` con category proporcionado pero vacío o con longitud mayor a 50 caracteres, THEN THE Validador SHALL retornar un ApiResponse con success en false, un mensaje de error descriptivo y código de estado 400

### Requirement 5: Eliminar producto

**User Story:** Como administrador de la tienda, quiero eliminar productos del inventario, para remover artículos descontinuados.

#### Acceptance Criteria

1. WHEN el Sistema_API recibe una solicitud DELETE en `/api/products/[id]` con un id existente, THE Sistema_API SHALL eliminar el Producto del Almacén_Memoria, retornar un ApiResponse con success en true, el campo data conteniendo el Producto eliminado y código de estado 200, de modo que el Producto ya no sea recuperable mediante solicitudes posteriores
2. IF el Sistema_API recibe una solicitud DELETE en `/api/products/[id]` con un id que no existe en el Almacén_Memoria, THEN THE Sistema_API SHALL retornar un ApiResponse con success en false, un mensaje de error indicando que el producto no fue encontrado y código de estado 404
3. IF el Sistema_API recibe una solicitud DELETE en `/api/products/[id]` donde el id no es un UUID válido, THEN THE Sistema_API SHALL retornar un ApiResponse con success en false, un mensaje de error indicando que el identificador es inválido y código de estado 400

### Requirement 6: Consultar productos con stock bajo

**User Story:** Como administrador de la tienda, quiero ver los productos que están por debajo de su stock mínimo, para priorizar su reabastecimiento.

#### Acceptance Criteria

1. WHEN el Sistema_API recibe una solicitud GET en `/api/products/low-stock`, THE Sistema_API SHALL retornar un ApiResponse con success en true y data conteniendo un array con todos los Productos cuyo campo stock es menor que su campo minStock, ordenados de forma ascendente por la diferencia (stock - minStock), con código de estado 200
2. IF el Sistema_API recibe una solicitud GET en `/api/products/low-stock` y ningún Producto cumple la condición de Stock_Bajo, THEN THE Sistema_API SHALL retornar un ApiResponse con success en true y data conteniendo un array vacío con código de estado 200
3. IF ocurre un error inesperado al procesar la solicitud GET en `/api/products/low-stock`, THEN THE Sistema_API SHALL retornar un ApiResponse con success en false y un campo error conteniendo un mensaje indicando que no se pudieron recuperar los productos con stock bajo, con código de estado 500

### Requirement 7: Página principal con tabla de productos

**User Story:** Como administrador de la tienda, quiero ver todos los productos en una tabla organizada, para tener una vista general del inventario.

#### Acceptance Criteria

1. THE Interfaz_Web SHALL mostrar una tabla en la página principal con las columnas: nombre, categoría, precio (formateado con 2 decimales), stock actual, stock mínimo y acciones
2. WHEN la Interfaz_Web carga la página principal, THE Interfaz_Web SHALL realizar una solicitud GET a `/api/products` y mostrar todos los productos almacenados en las filas de la tabla
3. WHILE un Producto tiene su campo stock menor que su campo minStock, THE Interfaz_Web SHALL resaltar visualmente la fila correspondiente en la tabla con un color de fondo diferenciado
4. IF la solicitud GET a `/api/products` retorna un array vacío, THEN THE Interfaz_Web SHALL mostrar un mensaje indicando que no hay productos registrados en lugar de una tabla vacía
5. IF la solicitud GET a `/api/products` falla por error de red o retorna success en false, THEN THE Interfaz_Web SHALL mostrar un mensaje de error indicando que no se pudieron cargar los productos

### Requirement 8: Formulario para agregar productos

**User Story:** Como administrador de la tienda, quiero un formulario para ingresar nuevos productos, para agregar artículos al inventario de forma sencilla.

#### Acceptance Criteria

1. THE Interfaz_Web SHALL mostrar un formulario con campos para name (tipo texto, máximo 100 caracteres), category (tipo texto, máximo 50 caracteres), price (tipo numérico, mayor a 0), stock (tipo numérico, mayor o igual a 0) y minStock (tipo numérico, mayor a 0), todos obligatorios
2. WHEN el usuario envía el formulario con todos los campos válidos según las restricciones del criterio 1, THE Interfaz_Web SHALL enviar una solicitud POST a `/api/products` con los datos ingresados
3. IF el usuario intenta enviar el formulario con algún campo vacío o con valores fuera de las restricciones definidas en el criterio 1, THEN THE Interfaz_Web SHALL impedir el envío y mostrar un mensaje de error junto al campo inválido indicando la restricción incumplida
4. WHEN la solicitud POST retorna success en true, THE Interfaz_Web SHALL actualizar la tabla de productos para incluir el nuevo Producto sin recargar la página completa y restablecer todos los campos del formulario a su estado inicial vacío
5. IF la solicitud POST retorna success en false, THEN THE Interfaz_Web SHALL mostrar el mensaje de error contenido en el campo error de la respuesta del Sistema_API en un elemento visible asociado al formulario

### Requirement 9: Actualizar stock de producto

**User Story:** Como administrador de la tienda, quiero actualizar el stock de un producto desde la interfaz, para registrar entradas y salidas de mercancía.

#### Acceptance Criteria

1. WHEN el usuario selecciona la acción de editar stock en un Producto de la tabla, THE Interfaz_Web SHALL mostrar un campo de entrada numérica en la fila correspondiente que acepte únicamente valores enteros en el rango de 0 a 999,999
2. WHEN el usuario confirma la actualización de stock con un valor válido, THE Interfaz_Web SHALL enviar una solicitud PUT a `/api/products/[id]` con el nuevo valor de stock y deshabilitar el campo de entrada hasta recibir la respuesta
3. WHEN la solicitud PUT retorna success en true, THE Interfaz_Web SHALL actualizar la fila correspondiente en la tabla con el nuevo valor de stock, cerrar el campo de entrada y mostrar una indicación visual de éxito durante al menos 2 segundos
4. IF la solicitud PUT retorna success en false o la conexión falla, THEN THE Interfaz_Web SHALL mostrar un mensaje de error indicando que la actualización no se pudo completar, restaurar el valor anterior de stock en el campo y habilitar nuevamente la edición
5. WHEN el usuario cancela la edición de stock sin confirmar, THE Interfaz_Web SHALL cerrar el campo de entrada y restaurar el valor de stock original sin enviar solicitud alguna al servidor

### Requirement 10: Eliminar producto desde la interfaz

**User Story:** Como administrador de la tienda, quiero eliminar productos desde la interfaz, para gestionar el inventario sin necesidad de herramientas externas.

#### Acceptance Criteria

1. WHEN el usuario selecciona la acción de eliminar en un Producto de la tabla, THE Interfaz_Web SHALL mostrar un diálogo de confirmación que incluya el nombre del Producto a eliminar y las opciones de confirmar o cancelar
2. WHEN el usuario confirma la eliminación, THE Interfaz_Web SHALL enviar una solicitud DELETE a `/api/products/[id]`
3. WHEN la solicitud DELETE retorna success en true, THE Interfaz_Web SHALL remover la fila del Producto de la tabla sin recargar la página completa
4. IF el usuario cancela el diálogo de confirmación, THEN THE Interfaz_Web SHALL cerrar el diálogo y mantener la fila del Producto sin cambios en la tabla
5. IF la solicitud DELETE retorna success en false o falla por error de red, THEN THE Interfaz_Web SHALL mostrar un mensaje de error indicando que la eliminación no se completó y mantener la fila del Producto visible en la tabla

### Requirement 11: Formato de respuesta API consistente

**User Story:** Como desarrollador, quiero que todas las respuestas de la API sigan un formato consistente, para facilitar el manejo de respuestas en el cliente.

#### Acceptance Criteria

1. THE Sistema_API SHALL retornar todas las respuestas exitosas con un código de estado HTTP en el rango 2xx y un objeto JSON ApiResponse donde success es true, data contiene el resultado de la operación y el campo error no está presente
2. THE Sistema_API SHALL retornar todas las respuestas de error con un código de estado HTTP en el rango 4xx o 5xx y un objeto JSON ApiResponse donde success es false, error contiene un mensaje que identifica la condición de error ocurrida y el campo data no está presente
3. IF el Sistema_API recibe una solicitud con un método HTTP no soportado por el endpoint, THEN THE Sistema_API SHALL retornar un ApiResponse con success en false, un mensaje de error indicando que el método no está permitido y código de estado 405
4. IF ocurre una excepción no controlada durante el procesamiento de una solicitud, THEN THE Sistema_API SHALL retornar un ApiResponse con success en false, un mensaje de error indicando que ocurrió un error interno del servidor y código de estado 500
5. IF el Sistema_API recibe una solicitud con datos de entrada que no cumplen las reglas de validación del endpoint, THEN THE Sistema_API SHALL retornar un ApiResponse con success en false, un mensaje de error indicando qué campo o campos fallaron la validación y código de estado 400

### Requirement 12: Tests de endpoints y validaciones

**User Story:** Como desarrollador, quiero tests automatizados para todos los endpoints, para garantizar el correcto funcionamiento de la API ante cambios.

#### Acceptance Criteria

1. THE Sistema_API SHALL tener tests que verifiquen la creación exitosa de un Producto con todos los campos válidos (name, category, price > 0, stock >= 0, minStock > 0), confirmando un status HTTP 201 y una respuesta con estructura ApiResponse donde success es true y data contiene el Producto creado con un id generado y un createdAt en formato ISO 8601
2. THE Sistema_API SHALL tener tests que verifiquen el rechazo de datos inválidos en la creación de un Producto con al menos un caso por cada regla de validación: name vacío, category vacío, price <= 0, stock < 0 y minStock <= 0, confirmando un status HTTP 400 y una respuesta con estructura ApiResponse donde success es false y error contiene un mensaje indicando el motivo del rechazo
3. THE Sistema_API SHALL tener tests que verifiquen la obtención de todos los productos con status HTTP 200 y la obtención por ID existente con status HTTP 200 retornando el Producto correspondiente, así como la obtención por ID inexistente con status HTTP 404 y una respuesta con success false
4. THE Sistema_API SHALL tener tests que verifiquen la actualización exitosa de un Producto existente con datos válidos confirmando status HTTP 200 y el Producto actualizado en la respuesta, así como el rechazo de datos inválidos con status HTTP 400 aplicando las mismas reglas de validación que en la creación, y el intento de actualización con ID inexistente con status HTTP 404
5. THE Sistema_API SHALL tener tests que verifiquen la eliminación exitosa de un Producto existente con status HTTP 200 y el intento de eliminación con ID inexistente con status HTTP 404 y una respuesta con success false
6. THE Sistema_API SHALL tener tests que verifiquen que el endpoint de productos con Stock_Bajo retorna con status HTTP 200 únicamente los Productos cuyo stock es estrictamente menor que su minStock, excluyendo aquellos donde stock es igual o mayor a minStock
7. THE Sistema_API SHALL mockear el módulo lib/store.ts en todos los tests de endpoints para aislar el comportamiento de cada Route Handler de la implementación del almacenamiento
