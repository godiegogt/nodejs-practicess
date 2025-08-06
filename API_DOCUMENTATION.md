# 📚 Documentación de la API - Sistema de Inventario

## 🔐 Autenticación

### Base URL
```
http://localhost:3000/api
```

### Headers Requeridos
Para endpoints protegidos, incluir el header:
```
Authorization: Bearer <token>
```

## 🔑 Endpoints de Autenticación

### 1. Registrar Usuario
```http
POST /auth/register
Content-Type: application/json

{
  "email": "usuario@ejemplo.com",
  "password": "password123",
  "name": "Usuario Ejemplo",
  "role": "USER"
}
```

**Respuesta exitosa (201):**
```json
{
  "success": true,
  "message": "Usuario registrado exitosamente",
  "data": {
    "user": {
      "id": "clx1234567890",
      "email": "usuario@ejemplo.com",
      "name": "Usuario Ejemplo",
      "role": "USER",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 2. Iniciar Sesión
```http
POST /auth/login
Content-Type: application/json

{
  "email": "admin@inventory.com",
  "password": "password123"
}
```

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "message": "Inicio de sesión exitoso",
  "data": {
    "user": {
      "id": "clx1234567890",
      "email": "admin@inventory.com",
      "name": "Administrador del Sistema",
      "role": "ADMIN",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 3. Obtener Perfil
```http
GET /auth/profile
Authorization: Bearer <token>
```

### 4. Cambiar Contraseña
```http
PUT /auth/change-password
Authorization: Bearer <token>
Content-Type: application/json

{
  "currentPassword": "password123",
  "newPassword": "newpassword123"
}
```

## 📦 Endpoints de Inventarios

### 1. Crear Inventario
```http
POST /inventories
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Almacén Principal",
  "description": "Almacén principal de la empresa",
  "location": "Edificio A, Nivel 1",
  "status": "ACTIVE"
}
```

### 2. Obtener Inventarios (con filtros)
```http
GET /inventories?page=1&limit=10&status=ACTIVE&search=almacén
Authorization: Bearer <token>
```

**Parámetros de consulta:**
- `page`: Número de página (default: 1)
- `limit`: Elementos por página (default: 10)
- `status`: Filtrar por estado (ACTIVE, INACTIVE, MAINTENANCE, ARCHIVED)
- `search`: Búsqueda en nombre, descripción y ubicación

### 3. Obtener Inventario por ID
```http
GET /inventories/:id
Authorization: Bearer <token>
```

### 4. Actualizar Inventario
```http
PUT /inventories/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Almacén Actualizado",
  "description": "Nueva descripción",
  "location": "Edificio B, Nivel 2",
  "status": "ACTIVE"
}
```

### 5. Eliminar Inventario
```http
DELETE /inventories/:id
Authorization: Bearer <token>
```

### 6. Obtener Estadísticas de Inventarios
```http
GET /inventories/stats
Authorization: Bearer <token>
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Estadísticas obtenidas exitosamente",
  "data": {
    "totalInventories": 3,
    "activeInventories": 3,
    "totalArticles": 7,
    "lowStockArticles": 2,
    "totalValue": 2349.97
  }
}
```

## 📋 Endpoints de Artículos

### 1. Crear Artículo
```http
POST /articles
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Laptop Dell XPS 13",
  "description": "Laptop de alta gama para desarrollo",
  "sku": "LAP-DELL-XPS13-001",
  "barcode": "7891234567890",
  "category": "Electrónicos",
  "brand": "Dell",
  "model": "XPS 13",
  "unit": "PIEZA",
  "price": 1299.99,
  "cost": 1100.00,
  "stock": 15,
  "minStock": 5,
  "maxStock": 50,
  "weight": 1.2,
  "dimensions": "30x20x1.5",
  "color": "Plata",
  "material": "Aluminio",
  "supplier": "Dell Technologies",
  "supplierCode": "DELL-XPS13-2024",
  "notes": "Incluye garantía de 3 años",
  "status": "ACTIVE",
  "inventoryId": "inventory_id_here"
}
```

### 2. Obtener Artículos (con filtros)
```http
GET /articles?page=1&limit=10&category=Electrónicos&brand=Dell&inStock=true&minPrice=1000&maxPrice=1500
Authorization: Bearer <token>
```

**Parámetros de consulta:**
- `page`: Número de página (default: 1)
- `limit`: Elementos por página (default: 10)
- `category`: Filtrar por categoría
- `brand`: Filtrar por marca
- `status`: Filtrar por estado (ACTIVE, INACTIVE, DISCONTINUED, OUT_OF_STOCK)
- `inventoryId`: Filtrar por inventario
- `search`: Búsqueda en nombre, descripción, SKU y código de barras
- `minPrice`, `maxPrice`: Rango de precios
- `inStock`: Solo artículos con stock > 0 (true/false)

### 3. Obtener Artículo por ID
```http
GET /articles/:id
Authorization: Bearer <token>
```

### 4. Actualizar Artículo
```http
PUT /articles/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "price": 1199.99,
  "stock": 20,
  "description": "Descripción actualizada"
}
```

### 5. Eliminar Artículo
```http
DELETE /articles/:id
Authorization: Bearer <token>
```

### 6. Actualizar Stock
```http
PATCH /articles/:id/stock
Authorization: Bearer <token>
Content-Type: application/json

{
  "quantity": 5,
  "operation": "add"
}
```

**Operaciones disponibles:**
- `add`: Sumar cantidad al stock actual
- `subtract`: Restar cantidad del stock actual
- `set`: Establecer stock a un valor específico

### 7. Obtener Estadísticas de Artículos
```http
GET /articles/stats
Authorization: Bearer <token>
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Estadísticas obtenidas exitosamente",
  "data": {
    "totalArticles": 7,
    "activeArticles": 7,
    "outOfStockArticles": 0,
    "lowStockArticles": 2,
    "totalValue": 2349.97,
    "averagePrice": 335.71
  }
}
```

## 🔍 Ejemplos de Uso con curl

### 1. Login y obtener token
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@inventory.com",
    "password": "password123"
  }'
```

### 2. Obtener inventarios con token
```bash
curl -X GET http://localhost:3000/api/inventories \
  -H "Authorization: Bearer <tu_token_aqui>"
```

### 3. Crear un inventario
```bash
curl -X POST http://localhost:3000/api/inventories \
  -H "Authorization: Bearer <tu_token_aqui>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mi Nuevo Almacén",
    "description": "Almacén para productos electrónicos",
    "location": "Edificio C, Piso 3",
    "status": "ACTIVE"
  }'
```

### 4. Obtener artículos con filtros
```bash
curl -X GET "http://localhost:3000/api/articles?category=Electrónicos&inStock=true&limit=5" \
  -H "Authorization: Bearer <tu_token_aqui>"
```

### 5. Actualizar stock de un artículo
```bash
curl -X PATCH http://localhost:3000/api/articles/<article_id>/stock \
  -H "Authorization: Bearer <tu_token_aqui>" \
  -H "Content-Type: application/json" \
  -d '{
    "quantity": 10,
    "operation": "add"
  }'
```

## 📊 Códigos de Error Comunes

### 400 - Bad Request
```json
{
  "success": false,
  "message": "Campos requeridos faltantes",
  "error": "MISSING_FIELDS"
}
```

### 401 - Unauthorized
```json
{
  "success": false,
  "message": "Token de acceso requerido",
  "error": "MISSING_TOKEN"
}
```

### 403 - Forbidden
```json
{
  "success": false,
  "message": "Acceso denegado. No eres propietario de este recurso",
  "error": "NOT_OWNER"
}
```

### 404 - Not Found
```json
{
  "success": false,
  "message": "Inventario no encontrado",
  "error": "INVENTORY_NOT_FOUND"
}
```

### 409 - Conflict
```json
{
  "success": false,
  "message": "El SKU ya existe",
  "error": "SKU_EXISTS"
}
```

### 500 - Internal Server Error
```json
{
  "success": false,
  "message": "Error interno del servidor",
  "error": "INTERNAL_ERROR"
}
```

## 🧪 Datos de Prueba

### Usuarios Disponibles
- **admin@inventory.com** (ADMIN) - password: password123
- **manager@inventory.com** (MANAGER) - password: password123
- **user@inventory.com** (USER) - password: password123

### Inventarios de Ejemplo
- Almacén Principal (ADMIN)
- Inventario de Oficina (MANAGER)
- Inventario de Mantenimiento (USER)

### Artículos de Ejemplo
- Laptop Dell XPS 13 (Electrónicos)
- Monitor Samsung 27" (Electrónicos)
- Teclado Mecánico Logitech (Periféricos)
- Papel A4 500 hojas (Papelería)
- Bolígrafos BIC Cristal (Papelería)
- Destornillador Phillips (Herramientas)
- Taladro DeWalt 20V (Herramientas Eléctricas)

## 🔧 Health Check

### Verificar estado del servidor
```http
GET /health
```

**Respuesta:**
```json
{
  "success": true,
  "message": "API de Inventario funcionando correctamente",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "version": "1.0.0"
}
``` 