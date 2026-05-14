# GolSystem V2 - Memoria del Proyecto

## Fecha: Abril 2026
## Versión: 2.0 - Match Center & Automatización

---

## 1. Analogía del Sistema: El Reloj de Alta Competición

### Componentes Principales

| Analogía | Entidad | Función |
|----------|---------|---------|
| **Carcasa** | Torneo | Contenedor principal. Define reglas (género, formato). Valida que equipos cumplan requisitos antes de inscribirse. |
| **Engranaje Maestro** | Fase | Controlador del tiempo. Estados: CONFIGURACION → EN_CURSO → FINALIZADA. Tiene "seguro de progresión" que bloquea Fase N hasta que N-1 esté FINALIZADA. |
| **Cámara de Combustión** | Grupo | Contenedor donde equipos "chocan". Distribución equitativa mediante Snake Draft (zigzag). |
| **Marcador de Energía** | Tabla de Posiciones | Entidad inteligente que observa partidos. Criterios FIFA: Puntos → Diferencia Gol → Goles a Favor. |
| **Cinta Transportadora** | Clasificación | Cuando Fase N finaliza, los mejores equipos "fluyen" automáticamente a Fase N+1 según tabla de posiciones. |

### Flujo de Estados (Máquina de Estado Finita)

```
┌─────────────────┐     ┌─────────────┐     ┌─────────────┐     ┌──────────────┐
│   CONFIGURACION │────▶│  EN_CURSO   │────▶│  FINALIZADA │────▶│   HISTORICO  │
│  (Setup inicial)│     │(Partidos en │     │  (Snapshot) │     │ (Goleadores, │
│                 │     │   juego)    │     │             │     │   Campeón)   │
└─────────────────┘     └─────────────┘     └─────────────┘     └──────────────┘
        │                       ▲                   │
        │                       │                   │
        ▼                       │                   ▼
┌─────────────────────────────────────┐      ┌──────────────────┐
│  TRIGGER AUTOMÁTICO:                │      │ FASE N+1         │
│  - Primer partido EN_JUEGO          │      │ (Equipos         │
│    → Cambia a EN_CURSO              │      │  clasificados    │
│  - Último partido FINALIZADO        │      │  automáticamente)│
│    → Cambia a FINALIZADA            │      │                  │
└─────────────────────────────────────┘      └──────────────────┘
```

---

## 2. Lógica de Automatización de Estados

### 2.1 De CONFIGURACION a EN_CURSO

**Trigger:** Evento `PARTIDO_INICIADO`

```java
@EventListener
public void onPartidoIniciado(PartidoIniciadoEvent event) {
    Partido partido = event.getPartido();
    Fase fase = partido.getFase();
    
    // Solo si está en CONFIGURACION
    if (fase.getEstado() == EstadoFase.CONFIGURACION) {
        fase.setEstado(EstadoFase.EN_CURSO);
        faseRepository.save(fase);
        
        // Notificar a frontend vía WebSocket
        webSocketService.notifyFaseEstadoChange(fase);
    }
}
```

### 2.2 De EN_CURSO a FINALIZADA

**Trigger:** Evento `PARTIDO_FINALIZADO`

```java
@EventListener
public void onPartidoFinalizado(PartidoFinalizadoEvent event) {
    Partido partido = event.getPartido();
    Fase fase = partido.getFase();
    
    // Verificar si todos los partidos están finalizados
    List<Partido> partidos = partidoRepository.findByFaseId(fase.getId());
    boolean todosFinalizados = partidos.stream()
        .allMatch(p -> p.getEstado() == EstadoPartido.FINALIZADO);
    
    if (todosFinalizados && fase.getEstado() == EstadoFase.EN_CURSO) {
        // 1. Snapshot histórico
        dispararEventoHistorico(fase.getId());
        
        // 2. Cambiar estado
        fase.setEstado(EstadoFase.FINALIZADA);
        faseRepository.save(fase);
        
        // 3. Notificar
        webSocketService.notifyFaseEstadoChange(fase);
    }
}
```

### 2.3 Reglas de Fechas Entre Fases

```java
// Al crear Fase N+1
public void crearSiguienteFase(Long torneoId) {
    Fase faseAnterior = obtenerUltimaFase(torneoId);
    
    LocalDate fechaInicioNueva = faseAnterior.getFechaFin().plusDays(1);
    
    Fase nuevaFase = new Fase();
    nuevaFase.setFechaInicio(fechaInicioNueva);
    nuevaFase.setFechaFin(fechaInicioNueva.plusWeeks(2)); // Default 2 semanas
    
    // Validar que no se solape
    if (nuevaFase.getFechaInicio().isBefore(faseAnterior.getFechaFin())) {
        throw new RuntimeException("Solapamiento de fechas no permitido");
    }
}
```

---

## 3. Match Center - Experiencia del Árbitro

### 3.1 Layout: Pantalla Dividida (50/50)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         MATCH CENTER - ÁRBITRO                              │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌────────────────────────────┐    ┌────────────────────────────┐          │
│  │      EQUIPO LOCAL          │    │     EQUIPO VISITANTE       │          │
│  │                            │    │                            │          │
│  │  [ESCUDO]                  │    │                  [ESCUDO]    │          │
│  │  Nombre Equipo A           │    │           Nombre Equipo B  │          │
│  │                            │    │                            │          │
│  │  ┌─────────┐ ┌─────────┐  │    │  ┌─────────┐ ┌─────────┐  │          │
│  │  │  GOL    │ │ TARJETA │  │    │  │ TARJETA │ │  GOL    │  │          │
│  │  │  ⚽     │ │   🟨    │  │    │  │   🟨    │ │  ⚽     │  │          │
│  │  └─────────┘ └─────────┘  │    │  └─────────┘ └─────────┘  │          │
│  │                            │    │                            │          │
│  │  MARCADOR: 2               │    │               MARCADOR: 1  │          │
│  │                            │    │                            │          │
│  │  ⚽ 15' Juan Pérez         │    │          ⚽ 34' Carlos Ruiz │          │
│  │  🟨 22' Luis Gómez          │    │                            │          │
│  │  ⚽ 67' Juan Pérez          │    │                            │          │
│  └────────────────────────────┘    └────────────────────────────┘          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│                    ┌─────────────────────────┐                              │
│                    │     ⏱️ 72:34           │                              │
│                    │   [PAUSAR] [FINALIZAR]  │                              │
│                    └─────────────────────────┘                              │
│                                                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                         TIMELINE DE EVENTOS                                 │
│  12' - Gol Local: Juan Pérez (Asist: Carlos López)                         │
│  15' - Amarilla Visitante: Pedro Sánchez (Falta)                           │
│  22' - Amarilla Local: Luis Gómez (Falta)                                  │
│  34' - Gol Visitante: Carlos Ruiz (Penal)                                  │
│  45' - Fin del Primer Tiempo                                               │
│  67' - Gol Local: Juan Pérez (Asist: Mario Díaz)                           │
├─────────────────────────────────────────────────────────────────────────────┤
│  [INICIAR] [PAUSAR] [ENTRETIEMPO] [REANUDAR] [FINALIZAR]                   │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 3.2 Estados del Cronómetro

```javascript
const ESTADOS_CRONOMETRO = {
  SIN_INICIAR: 'SIN_INICIAR',     // Partido no ha empezado
  EN_JUEGO: 'EN_JUEGO',           // Cronómetro corriendo
  PAUSADO: 'PAUSADO',             // Pausa por lesión/evento
  ENTRETIEMPO: 'ENTRETIEMPO',     // Medio tiempo
  TIEMPO_EXTRA: 'TIEMPO_EXTRA',   // Prórroga (si aplica)
  FINALIZADO: 'FINALIZADO'        // Partido terminado
};
```

### 3.3 Acciones del Árbitro

**Secuencia de Registro de Gol:**
1. Árbitro hace clic en botón "GOL" del lado correspondiente (Local/Visitante)
2. Sistema despliega lista de jugadores del equipo filtrado
3. Árbitro selecciona jugador autor del gol
4. Sistema registra:
   - Autor del gol
   - Minuto del partido (automático del cronómetro)
   - Asistencia (opcional, seleccionar jugador)
   - Tipo de gol (normal, penal, tiro libre, etc.)
5. Sistema actualiza:
   - Marcador en pantalla
   - Tabla de posiciones (suma gol a favor/autor)
   - Timeline de eventos

**Secuencia de Tarjeta:**
1. Clic en "TARJETA" 🟨 o 🟥
2. Seleccionar jugador de lista filtrada
3. Seleccionar motivo (falta, protesta, etc.)
4. Sistema registra:
   - Jugador sancionado
   - Tipo de tarjeta
   - Minuto
   - Motivo
5. Si es tarjeta roja → Marcar jugador como "No elegible" para siguiente partido

### 3.4 Reglas de Sanciones Automáticas

```java
@EventListener
public void onTarjetaRojaRegistrada(TarjetaRojaEvent event) {
    Tarjeta tarjeta = event.getTarjeta();
    Jugador jugador = tarjeta.getJugador();
    
    // Suspender para siguiente partido de la fase
    Suspension suspension = new Suspension();
    suspension.setJugador(jugador);
    suspension.setFase(tarjeta.getPartido().getFase());
    suspension.setPartidosRestantes(1);
    suspension.setMotivo("Tarjeta roja directa");
    suspensionRepository.save(suspension);
    
    // Notificar que jugador no está disponible
    webSocketService.notifyJugadorSuspendido(jugador);
}

// Acumulación de amarillas
@Scheduled(cron = "0 0 * * * *") // Cada hora
public void verificarAcumulacionAmarillas() {
    List<Jugador> jugadoresCon2Amarillas = jugadorRepository
        .findWith2AmarillasEnFaseActual();
    
    for (Jugador j : jugadoresCon2Amarillas) {
        crearSuspension(j, 1, "Acumulación de 2 tarjetas amarillas");
    }
}
```

---

## 4. Reorganización de Interfaz - TorneoDetail

### 4.1 Sistema de Pestañas (Tabs)

```
┌─────────────────────────────────────────────────────────────────┐
│  [TORNEO NOMBRE]              [Estado: EN_CURSO]               │
├─────────────────────────────────────────────────────────────────┤
│  [General] [Configuración] [Clasificación] [Fixture] [Equipos]│
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  CONTENIDO SEGÚN PESTAÑA ACTIVA                                 │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│  [Botón de Acción Principal - Cambia según contexto]           │
└─────────────────────────────────────────────────────────────────┘
```

**Pestaña General:**
- Información del torneo (nombre, descripción, fechas)
- Estadísticas generales (equipos inscritos, partidos jugados, etc.)
- Fase actual y su estado
- Botón FAB: "Ir a Fase Actual"

**Pestaña Configuración:**
- Solo visible si hay fase en CONFIGURACION
- Botón: "Configurar Mundo" (abre PhaseConfig modal)
- Formulario de configuración de fase actual

**Pestaña Clasificación:**
- Tabla de posiciones dinámica por grupo
- Ordenada por criterios FIFA
- Colores: Verde (clasificados), Amarillo (mejores terceros), Rojo (eliminados)

**Pestaña Fixture:**
- Lista de partidos por jornada
- Filtros: Todos, Por Jugar, En Curso, Finalizados
- Clic en partido → Abre Match Center
- Vista de calendario (opcional)

**Pestaña Equipos:**
- Lista de equipos inscritos
- Escudos, estadísticas por equipo
- Botón: "Ver Plantilla" (muestra jugadores)

### 4.2 Botón de Acción Principal (FAB - Floating Action Button)

**Contextos del FAB:**

| Estado del Torneo | Texto del FAB | Acción |
|-------------------|---------------|--------|
| Sin fases | "Crear Primera Fase" | Abre PhaseConfig |
| Fase en CONFIGURACION | "Configurar Fase" | Abre PhaseConfig |
| Fase EN_CURSO | "Ver Partidos" | Va a pestaña Fixture |
| Fase FINALIZADA | "Avanzar Siguiente Fase" | Crea Fase N+1 |
| Torneo FINALIZADO | "Ver Histórico" | Muestra campeón/estadísticas |

---

## 5. API Endpoints - Match Center

### 5.1 Endpoints de Partido

```
POST   /api/partidos/{id}/iniciar
POST   /api/partidos/{id}/pausar
POST   /api/partidos/{id}/reanudar
POST   /api/partidos/{id}/finalizar
POST   /api/partidos/{id}/entretiempo
POST   /api/partidos/{id}/tiempo-extra

POST   /api/partidos/{id}/eventos/gol
Body: {
  jugadorId: number,
  asistenciaId: number (opcional),
  tipoGol: 'NORMAL' | 'PENAL' | 'TIRO_LIBRE' | 'AUTOGOL',
  minuto: number
}

POST   /api/partidos/{id}/eventos/tarjeta
Body: {
  jugadorId: number,
  tipo: 'AMARILLA' | 'ROJA',
  motivo: string,
  minuto: number
}

GET    /api/partidos/{id}/eventos
Response: [
  { id, tipo, minuto, jugador, descripcion, timestamp }
]

GET    /api/partidos/{id}/estado-cronometro
Response: {
  estado: 'SIN_INICIAR' | 'EN_JUEGO' | 'PAUSADO' | 'ENTRETIEMPO' | 'FINALIZADO',
  tiempoTranscurrido: number, // en segundos
  tiempoExtra: number,
  tiempoPausaTotal: number
}
```

### 5.2 WebSocket - Tiempo Real

```javascript
// Suscripción a eventos del partido
stompClient.subscribe('/topic/partido/{id}/eventos', (message) => {
  const evento = JSON.parse(message.body);
  // Actualizar timeline
  // Actualizar marcador si es gol
  // Mostrar notificación
});

// Suscripción a cambio de estado
stompClient.subscribe('/topic/partido/{id}/estado', (message) => {
  const estado = JSON.parse(message.body);
  // Actualizar cronómetro
  // Cambiar botones disponibles
});
```

---

## 6. Seguridad y Roles

### 6.1 Roles del Sistema

| Rol | Permisos en Match Center | Permisos en Fases |
|-----|--------------------------|-------------------|
| **ADMIN** | Todas las acciones | Crear, editar, cerrar fases |
| **ARBITRO** | Iniciar, pausar, registrar goles/tarjetas | Solo ver estado |
| **CAPITAN** | Ver partidos de su equipo | Solo ver fixture |
| **ESPECTADOR** | Ver partidos en vivo | Solo ver resultados |

### 6.2 Validaciones de Seguridad

```java
@PreAuthorize("hasRole('ARBITRO') or hasRole('ADMIN')")
public void registrarGol(Long partidoId, GolRequest request) {
    // Verificar que el árbitro está asignado a este partido
    Partido partido = partidoRepository.findById(partidoId);
    if (!partido.getArbitro().equals(getCurrentUser())) {
        throw new AccessDeniedException("No eres el árbitro asignado");
    }
    // Registrar gol...
}
```

---

## 7. Checklist de Implementación

### Fase 1: Backend (Java/Spring Boot)

- [ ] Crear entidad `EventoPartido` (Gol, Tarjeta, Sustitución, etc.)
- [ ] Crear `CronometroService` con estados y transiciones
- [ ] Implementar `EventListener` para automatización de fases
- [ ] Crear endpoints REST para Match Center
- [ ] Configurar WebSocket para tiempo real
- [ ] Implementar lógica de suspensiones automáticas
- [ ] Agregar validación de fechas entre fases

### Fase 2: Frontend (React)

- [ ] Crear componente `MatchCenter.jsx` con layout 50/50
- [ ] Crear componente `Cronometro.jsx` con controles
- [ ] Crear componente `EventoTimeline.jsx`
- [ ] Crear modal de selección de jugadores
- [ ] Reorganizar `TorneoDetail.jsx` con Tabs
- [ ] Implementar servicio WebSocket
- [ ] Agregar restricción de fechas en PhaseConfig

### Fase 3: Integración

- [ ] Conectar frontend con endpoints del backend
- [ ] Pruebas de sincronización de cronómetro
- [ ] Pruebas de eventos en tiempo real
- [ ] Pruebas de automatización de fases
- [ ] Documentación final

---

## 8. Notas Técnicas Importantes

### 8.1 Sincronización del Cronómetro

```javascript
// El cronómetro se sincroniza con el servidor cada 10 segundos
// para evitar desviaciones por lag de red

useEffect(() => {
  const syncInterval = setInterval(() => {
    partidoService.getEstadoCronometro(partidoId)
      .then(estado => {
        if (Math.abs(estado.tiempoTranscurrido - tiempoLocal) > 5) {
          setTiempo(estado.tiempoTranscurrido);
        }
      });
  }, 10000);
  
  return () => clearInterval(syncInterval);
}, []);
```

### 8.2 Manejo de Desconexiones

```javascript
// Si el árbitro pierde conexión, el cronómetro sigue corriendo en servidor
// Al reconectar, se sincroniza automáticamente

stompClient.onDisconnect = () => {
  showNotification('Conexión perdida. El cronómetro sigue en servidor.');
};

stompClient.onConnect = () => {
  showNotification('Reconectado. Sincronizando...');
  sincronizarCronometro();
};
```

### 8.3 Backup de Eventos

Cada evento (gol, tarjeta) se guarda inmediatamente en base de datos y se envía por WebSocket. Si el WebSocket falla, el evento ya está persistido.

---

## 9. Contacto y Desarrolladores

**Proyecto:** GolSystem V2  
**Arquitecto de Software:** Juan David Herrera  
**Fecha de Documentación:** Abril 2026  
**Versión:** 2.0 - Match Center & Automatización

---

**Última Actualización:** Inicio de implementación del Match Center y sistema de automatización de fases.
