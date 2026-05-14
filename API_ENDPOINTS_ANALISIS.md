# Análisis de Endpoints para Goleadores

## Problema Identificado
Los goles no aparecen en la tabla de goleadores aunque se registran en los partidos.

## Endpoints Actuales - Guardado de Eventos

### MatchCenter.jsx
```javascript
// Registrar evento (gol, tarjeta, etc.)
POST /partidos/${partidoId}/eventos

// Evento enviado:
{
  tipo: 'GOL',              // Tipo de evento
  partidoId: 123,           // ID del partido
  equipoId: 456,            // ID del equipo
  jugadorId: 789,           // ID del jugador
  minuto: 65,               // Minuto del gol
  descripcion: 'Gol de Juan Perez',
  tipoGol: 'NORMAL'         // Tipo de gol (opcional)
}
```

## Endpoints Actuales - Obtención de Datos

### partidoService.js
```javascript
// Obtener eventos del partido
GET /partidos/${partidoId}/eventos
```

### matchService.js
```javascript
// Obtener partidos por torneo
GET /encuentros/torneo/${torneoId}

// Obtener eventos de un partido (NUEVO)
GET /encuentros/${id}/eventos

// Registrar evento (NUEVO - alternativa)
POST /encuentros/${id}/eventos
```

### tournamentService.js
```javascript
// Obtener goleadores del torneo
GET /torneos/${id}/goleadores
```

## Causa Probable del Problema

El MatchCenter guarda eventos en `/partidos/${partidoId}/eventos` pero el backend puede estar guardando los eventos bajo una estructura diferente o el endpoint `/encuentros/torneo/${torneoId}` no incluye los eventos anidados.

## Solución Implementada

1. **GoleadoresTable.jsx** ahora:
   - Intenta obtener eventos desde `partido.eventos`
   - Si no existe, llama a `matchService.getEventos(partido.id)` → `/encuentros/${id}/eventos`
   - Si falla, intenta `partidoService.getEventos(partido.id)` → `/partidos/${id}/eventos`
   - Filtra eventos de tipo 'GOL' y acumula goles por jugador

2. **matchService.js** agregó:
   - `getEventos(id)` → `GET /encuentros/${id}/eventos`
   - `registrarEvento(id, evento)` → `POST /encuentros/${id}/eventos`

## Verificación del Backend Necesaria

Verificar si el backend tiene estos endpoints implementados:

```
GET    /encuentros/:id/eventos    - Obtener eventos de un encuentro
POST   /encuentros/:id/eventos    - Registrar evento en encuentro
GET    /torneos/:id/goleadores    - Obtener goleadores agregados
```

## Estructura Esperada de Evento (Backend)

```java
@Entity
public class EventoPartido {
    Long id;
    Long partidoId;        // o encuentro_id
    Long equipoId;
    Long jugadorId;
    String tipo;           // 'GOL', 'TARJETA_AMARILLA', 'TARJETA_ROJA'
    Integer minuto;
    String descripcion;
    String tipoGol;        // 'NORMAL', 'PENAL', etc.
    LocalDateTime timestamp;
}
```

## Acción Recomendada

1. Verificar que el backend esté guardando los eventos correctamente
2. Confirmar que el endpoint `/encuentros/:id/eventos` retorne los eventos
3. Verificar que el endpoint `/torneos/:id/goleadores` haga la agregación de goles por jugador
