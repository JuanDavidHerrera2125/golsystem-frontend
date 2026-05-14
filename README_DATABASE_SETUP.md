# GolSystem V2 - Configuración de Base de Datos y Pruebas

Este documento explica cómo configurar y probar el sistema completo con base de datos MySQL real.

## Configuración Requerida

### 1. Base de Datos MySQL

Asegúrate de tener MySQL instalado y corriendo. Crea la base de datos con:

```sql
CREATE DATABASE golsystemv;
```

### 2. Backend Spring Boot

Tu backend debe estar configurado con las siguientes propiedades en `application.properties`:

```properties
# Configuración del DataSource
spring.datasource.url=jdbc:mysql://localhost:3306/golsystemv?createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=123456789
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# Configuración de JPA / Hibernate
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true

# Evita que Spring intente usar una DB en memoria si falla la principal
spring.datasource.type=com.zaxxer.hikari.HikariDataSource
```

### 3. Endpoint del Backend

El frontend está configurado para conectarse a: `http://localhost:8080/api`

Asegúrate de que tu backend Spring Boot esté corriendo en este puerto.

## Uso del Sistema

### 1. Iniciar la Aplicación

1. Inicia tu backend Spring Boot
2. Inicia el frontend con `npm start`
3. Abre `http://localhost:3000` en tu navegador

### 2. Configurar Datos de Prueba

El sistema incluye un gestor de base de datos para crear datos de prueba automáticamente:

1. **Accede al Gestor de Base de Datos**:
   - Haz clic en "Base de Datos" en el menú lateral
   - O navega directamente a `http://localhost:3000/admin/database`

2. **Verificar Estado Actual**:
   - El gestor muestra cuántos registros existen en cada tabla
   - Usa el botón "Actualizar Estado" para ver los datos más recientes

3. **Crear Torneo de Prueba**:
   - Haz clic en "Crear Torneo Completo"
   - Esto generará automáticamente:
     - **1 Torneo**: "Copa Municipal 2024"
     - **6 Equipos**: Con nombres únicos y colores
     - **30 Jugadores**: 5 jugadores por equipo
     - **15 Partidos**: Sistema de todos contra todos
     - **6 Resultados**: Partidos ya finalizados con goles

4. **Explorar los Datos**:
   - Navega por las diferentes secciones de la aplicación
   - Dashboard: Estadísticas en tiempo real
   - Torneos: Lista y detalles del torneo creado
   - Equipos: Información de los 6 equipos
   - Jugadores: Lista completa de jugadores
   - Partidos: Programación y resultados

## Datos Generados Automáticamente

### Torneo
- **Nombre**: Copa Municipal 2024
- **Categoría**: FÚTBOL
- **Tipo**: LIGA
- **Fechas**: 15 de enero al 15 de marzo de 2024
- **Estado**: EN_CURSO (después de iniciarse)

### Equipos
1. **Fútbol Club Municipal** (FCM001)
   - Colores: Rojo y Blanco
2. **Deportivo La Paz** (DEP002)
   - Colores: Azul y Amarillo
3. **Atlético Nacional** (ATL003)
   - Colores: Verde y Negro
4. **Juventud Unida** (JUV004)
   - Colores: Magenta y Cyan
5. **Sporting Club** (SPR005)
   - Colores: Naranja y Púrpura
6. **Unión Central** (UNI006)
   - Colores: Granate y Plateado

### Jugadores
Cada equipo tiene 5 jugadores con:
- Documentos de identidad únicos
- Nombres y apellidos realistas
- Posiciones (Delantero, Mediocampista, Defensa, Portero)
- Números de camiseta del 1 al 12
- Fechas de nacimiento realistas

### Partidos
- **Formato**: Todos contra todos (liga simple)
- **Total**: 15 partidos
- **Fechas**: Cada 3 días desde el 15 de enero
- **Resultados**: 6 partidos ya finalizados con goles aleatorios

## Verificación en MySQL

Puedes verificar los datos directamente en MySQL:

```sql
-- Ver torneos
USE golsystemv;
SELECT * FROM torneo;

-- Ver equipos
SELECT * FROM equipo;

-- Ver jugadores
SELECT j.*, e.nombre as equipo_nombre 
FROM jugador j 
JOIN equipo e ON j.equipo_id = e.id;

-- Ver partidos
SELECT p.*, 
       el.nombre as equipo_local, 
       ev.nombre as equipo_visitante 
FROM encuentro p 
JOIN equipo el ON p.equipo_local_id = el.id 
JOIN equipo ev ON p.equipo_visitante_id = ev.id;
```

## Funcionalidades de Prueba

### 1. Dashboard
- Estadísticas en tiempo real
- Torneos recientes
- Goleadores (simulados)
- Partidos recientes

### 2. Gestión de Torneos
- Ver lista de torneos
- Detalles del torneo
- Estado actual

### 3. Gestión de Equipos
- Lista completa de equipos
- Información detallada
- Jugadores por equipo

### 4. Gestión de Jugadores
- Listado completo
- Información personal
- Equipo asignado

### 5. Gestión de Partidos
- Calendario de partidos
- Resultados
- Estados (Programado, En Juego, Finalizado)

## Limpieza de Datos

Si necesitas limpiar todos los datos y empezar de nuevo:

1. Ve al Gestor de Base de Datos
2. Usa "Limpiar Base de Datos"
3. Confirma la acción (¡es irreversible!)
4. Crea nuevos datos de prueba

## Troubleshooting

### Problemas Comunes

1. **Error de Conexión**:
   - Verifica que MySQL esté corriendo
   - Confirma las credenciales en `application.properties`
   - Asegúrate de que el backend esté corriendo

2. **Datos no Aparecen**:
   - Refresca la página del gestor de base de datos
   - Revisa la consola del navegador para errores
   - Verifica los logs del backend

3. **Error 404**:
   - Confirma que el backend esté en `http://localhost:8080`
   - Verifica las rutas del API

### Logs Útiles

- **Frontend**: Revisa la consola del desarrollador del navegador
- **Backend**: Revisa los logs de Spring Boot
- **MySQL**: Revisa el error log de MySQL

## Flujo de Trabajo Recomendado

1. **Configurar**: Asegúrate de que todo esté corriendo
2. **Limpiar**: Usa "Limpiar Base de Datos" si hay datos viejos
3. **Crear**: Usa "Crear Torneo Completo" para generar datos
4. **Explorar**: Navega por todas las secciones
5. **Verificar**: Revisa los datos directamente en MySQL
6. **Probar**: Realiza operaciones CRUD desde la interfaz

Este sistema te permite probar completamente la aplicación GolSystem V2 con datos realistas y persistentes en MySQL.
