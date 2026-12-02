# CotiTech — Plataforma de Pre-Cotización Automática de Hardware y Celulares

**CotiTech** es una plataforma web orientada a la compra-venta inversa de tecnología, donde los usuarios actúan como **Clientes Vendedores** para obtener una pre-cotización instantánea y un folio de seguimiento por sus computadoras, componentes de PC o teléfonos celulares, frente a un tabulador administrado por una **Empresa Compradora**.

## Arquitectura del Sistema

El proyecto implementa una arquitectura **Cliente-Servidor en 3 Capas**:
1. **Capa de Presentación (Frontend):** Interfaz web responsiva (`public/index.html`) con cálculo dinámico de rangos de oferta y modo de respaldo local.
2. **Capa de Lógica de Negocio (Backend):** API REST desarrollada en **NestJS** con reglas de depreciación por estado estético, funcionalidad operativa y accesorios.
3. **Capa de Persistencia (Base de Datos):** Almacenamiento relacional en **SQLite** (`cotitech.db`) mediante el motor nativo `node:sqlite` con inicialización automática de tabulador y folios de prueba.

## Roles del Sistema
* **Cliente Vendedor:** Selecciona categoría y modelo de su equipo, indica condiciones físicas/funcionales y recibe un rango de oferta estimado junto con un folio único (`CTZ-XXXXX`).
* **Empresa Compradora (Valuador):** Administra el catálogo de precios base y revisa, aprueba (`ACEPTADO`) o rechaza (`RECHAZADO`) las solicitudes recibidas.

## Instalación y Ejecución Local

1. Instalar dependencias:
   ```bash
   npm install