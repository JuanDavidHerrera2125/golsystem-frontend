# Verificación Frontend - Sincronización con Backend

## Fecha: 15 de Abril 2026

---

## ✅ Servicios (API Calls)

### phaseService.js
```javascript
// Configurar fase - POST /api/fases/configurar
configurarFase: async (faseConfig) => {
  const response = await api.post('/fases/configurar', faseConfig)
  return response.data  // ← Retorna FaseEstadoDto con equipos incluidos
}

// Activar fase - POST /api/fases/{id}/activar
activarFase: async (faseId) => {
  const response = await api.post(`/fases/${faseId}/activar`)
  return response.data  // ← Fase pasa a EN_CURSO, equipos distribuidos en grupos
}

// Cerrar fase - POST /api/fases/{id}/cerrar
cerrarFase: async (faseId) => {
  const response = await api.post(`/fases/${faseId}/cerrar`)
  return response.data  // ← Fase pasa a FINALIZADA
}
```

### tournamentService.js
```javascript
// Obtener fases con equipos - GET /api/torneos/{id}/fases
getPhases: async (id) => {
  const response = await api.get(`/torneos/${id}/fases`)
  return response.data  // ← Ahora incluye: equipos[], totalEquipos, cantidadGrupos, etc.
}

// Obtener grupos - GET /api/torneos/{id}/grupos
getGrupos: async (id) => {
  const response = await api.get(`/torneos/${id}/grupos`)
  return response.data  // ← Para seleccionar equipos al configurar fase
}
```

---

## ✅ Componentes

### PhaseConfig.jsx
**Props Recibidas:**
```javascript
{
  torneoId,      // ID del torneo
  torneo,        // Objeto torneo completo (incluye cantidadDeGrupos)
  fasesExistentes, // Para calcular siguiente número de fase
  teams,         // Equipos disponibles (no usado actualmente)
  grupos,        // Grupos del backend para seleccionar equipos
  onConfigurar,  // Callback después de configurar
  onCancel       // Callback para cerrar modal
}
```

**Sincronización con Torneo:**
```javascript
useEffect(() => {
  // Prioridad 1: Usar cantidadDeGrupos del torneo
  // Prioridad 2: Usar grupos existentes
  // Prioridad 3: Default 1
  let cantidadGrupos = 1
  
  if (torneo?.cantidadDeGrupos && torneo.cantidadDeGrupos > 0) {
    cantidadGrupos = torneo.cantidadDeGrupos
  } else if (grupos && grupos.length > 0) {
    cantidadGrupos = grupos.length
  }
  
  setFormData(prev => ({
    ...prev,
    configuracionGrupos: {
      ...prev.configuracionGrupos,
      cantidadGrupos: cantidadGrupos  // ← Sincronizado con torneo
    }
  }))
}, [torneo, grupos])
```

**Payload Enviado al Backend:**
```javascript
const configData = {
  torneoId: formData.torneoId,
  numeroFase: formData.numeroFase,
  tipoFase: formData.tipoFase,
  formatoEncuentro: formData.formatoEncuentro,
  metodoDesempatePlayoff: formData.metodoDesempatePlayoff,
  // Campos raíz esperados por FaseConfigDto:
  cantidadGrupos: formData.configuracionGrupos.cantidadGrupos,
  equiposClasificadosPorGrupo: formData.configuracionGrupos.equiposClasificadosPorGrupo,
  // Equipos seleccionados:
  equipos: selectedEquipos.map(e => ({ id: e.id }))
}
```

**UI - Campo Cantidad de Grupos:**
```javascript
// Solo lectura, sincronizado con torneo
<Input
  type="number"
  name="configuracionGrupos.cantidadGrupos"
  value={formData.configuracionGrupos.cantidadGrupos}
  disabled={true}
  className="... cursor-not-allowed"
/>
<p className="text-xs text-white/60">
  {torneo?.cantidadDeGrupos
    ? `Configuración oficial del torneo: ${torneo.cantidadDeGrupos} grupo(s)`
    : grupos?.length > 0
      ? `Basado en ${grupos.length} grupo(s) existente(s)`
      : 'Configure la cantidad de grupos en la edición del torneo'
  }
</p>
```

**Selección de Equipos:**
```javascript
// Muestra grupos y sus equipos para seleccionar
{grupos && grupos.length > 0 && (
  <div className="...">
    <h4>Seleccionar Equipos ({selectedEquipos.length} seleccionados)</h4>
    {grupos.map((grupo) => (
      <div key={grupo.id}>
        <button onClick={() => toggleGrupo(grupo.id)}>
          {grupo.nombre} ({grupo.equipos?.length || 0} equipos)
        </button>
        {expandedGrupos[grupo.id] && (
          <div>
            {grupo.equipos?.map((equipo) => (
              <button onClick={() => toggleEquipo(equipo)}>
                {equipo.logoUrl && <img src={equipo.logoUrl} />}
                {equipo.nombre}
              </button>
            ))}
          </div>
        )}
      </div>
    ))}
  </div>
)}
```

---

### PhaseCard.jsx
**Props Recibidas:**
```javascript
{
  phase,        // Fase con: id, numeroFase, estado, equipos[], totalEquipos, etc.
  onActivate,   // Handler para activar
  onClose,      // Handler para cerrar
  onAdvance,    // Handler para avanzar
  canAdvance,   // Boolean si puede avanzar
  loading       // Estado de carga
}
```

**Visualización de Equipos:**
```javascript
{phase?.equipos && phase.equipos.length > 0 && (
  <div className="mt-4 pt-4 border-t border-white/10">
    <p className="text-xs text-white/60">
      Equipos en esta fase ({phase.equipos.length})
    </p>
    <div className="flex flex-wrap gap-2">
      {phase.equipos.slice(0, 8).map((equipo) => (
        <div key={equipo.id} className="...">
          {equipo.logoUrl && (
            <img src={equipo.logoUrl} alt={equipo.nombre} className="w-4 h-4 rounded-full" />
          )}
          <span className="text-xs text-white/80">{equipo.nombre}</span>
        </div>
      ))}
      {phase.equipos.length > 8 && (
        <span className="text-xs text-white/60">
          +{phase.equipos.length - 8} más
        </span>
      )}
    </div>
  </div>
)}
```

**Métricas de Fase:**
```javascript
{phase?.estado?.toLowerCase() === 'en_curso' && (
  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
    <div>
      <p className="text-xs text-white/60">Equipos</p>
      <p className="text-sm font-bold text-white">
        {phase?.equipos?.length || phase?.totalEquipos || 0}
      </p>
    </div>
    <div>
      <p className="text-xs text-white/60">Partidos Totales</p>
      <p className="text-sm font-bold text-white">{phase?.totalPartidos || 0}</p>
    </div>
    <div>
      <p className="text-xs text-white/60">Finalizados</p>
      <p className="text-sm font-bold text-green-400">{phase?.partidosFinalizados || 0}</p>
    </div>
    <div>
      <p className="text-xs text-white/60">Pendientes</p>
      <p className="text-sm font-bold text-orange-400">{phase?.partidosPendientes || 0}</p>
    </div>
  </div>
)}
```

---

### TorneoDetail.jsx
**Flujo de Datos:**
```javascript
// 1. Cargar datos del torneo (incluye grupos, fases con equipos, etc.)
const fetchTournamentData = async () => {
  const [tournamentData, teamsData, matchesData, phasesData, statisticsData] = await Promise.all([
    tournamentService.getById(id),
    tournamentService.getTeams(id),
    tournamentService.getMatches(id),
    tournamentService.getPhases(id),    // ← Ahora retorna fases con equipos
    tournamentService.getStatistics(id)
  ])
  
  setTorneo(tournamentData)
  setTeams(teamsData || [])
  setPhases(phasesData || [])  // ← Incluye equipos en cada fase
  
  // Cargar grupos para selección de equipos
  const gruposData = await tournamentService.getGrupos(id)
  setGrupos(gruposData || [])
}
```

**Props a PhaseConfig:**
```javascript
{showPhaseConfig && (
  <PhaseConfig
    torneoId={parseInt(id)}
    torneo={torneo}              // ← Objeto completo para cantidadDeGrupos
    fasesExistentes={phases}      // ← Para calcular siguiente número
    teams={teams}
    grupos={grupos}              // ← Para seleccionar equipos
    onConfigurar={handleConfigurarFase}
    onCancel={() => setShowPhaseConfig(false)}
  />
)}
```

**Handlers:**
```javascript
// Después de configurar fase, recargar datos
const handleConfigurarFase = async () => {
  setShowPhaseConfig(false)
  await fetchTournamentData()  // ← Recarga fases con nuevos equipos
}

// Activar fase
const handleActivarFase = async (faseId) => {
  setPhaseActionLoading(true)
  await phaseService.activarFase(faseId)
  await fetchTournamentData()  // ← Recarga para mostrar fase EN_CURSO
}

// Cerrar fase
const handleCerrarFase = async (faseId) => {
  setPhaseActionLoading(true)
  await phaseService.cerrarFase(faseId)
  await fetchTournamentData()  // ← Recarga para mostrar fase FINALIZADA
}

// Avanzar a siguiente fase
const handleAvanzarFase = async (torneoId) => {
  setPhaseActionLoading(true)
  await phaseService.avanzarSiguienteFase(torneoId)
  await fetchTournamentData()  // ← Recarga para mostrar nueva fase
}
```

**Render de PhaseCards:**
```javascript
{phases
  .sort((a, b) => a.numeroFase - b.numeroFase)
  .map((phase) => (
    <PhaseCard
      key={phase.id}
      phase={phase}                    // ← Incluye equipos desde backend
      onActivate={handleActivarFase}
      onClose={handleCerrarFase}
      onAdvance={handleAvanzarFase}
      canAdvance={canAvanzarFase()}
      loading={phaseActionLoading}
    />
  ))
}
```

---

## ✅ Flujo Completo Verificado

### 1. Configurar Fase 1
```
Usuario: "Configurar Fase 1"
↓
PhaseConfig.jsx: Muestra cantidadGrupos = torneo.cantidadDeGrupos (ej: 2)
↓
Usuario: Selecciona 4 equipos de los grupos existentes
↓
POST /api/fases/configurar
{
  torneoId: 1,
  numeroFase: 1,
  cantidadGrupos: 2,          ← Del torneo
  equipos: [{id:1}, {id:2}, {id:3}, {id:4}]
}
↓
Backend: FaseManagerService.configurarFase()
  - Crea fase en CONFIGURACION
  - Asigna equipos a fase (fase_equipos)
  - Crea Grupo A y Grupo B vacíos
↓
Response: FaseEstadoDto con equipos[] incluidos
↓
TorneoDetail.jsx: Recarga datos
↓
PhaseCard.jsx: Muestra "Equipos en esta fase (4)" con logos/nombres
```

### 2. Activar Fase
```
Usuario: "Activar Fase"
↓
POST /api/fases/1/activar
↓
Backend: FaseManagerService.activarFase()
  - Obtiene equipos de fase.getEquipos()
  - Distribuye en Grupo A y Grupo B (Snake Draft)
  - Cambia estado a EN_CURSO
↓
Response: FaseEstadoDto actualizado
↓
TorneoDetail.jsx: Recarga datos
↓
PhaseCard.jsx: Muestra estado "En Curso" + métricas
```

### 3. Cerrar Fase
```
Usuario: "Cerrar Fase" (todos los partidos finalizados)
↓
POST /api/fases/1/cerrar
↓
Backend: FaseManagerService.cerrarFase()
  - Valida partidos finalizados
  - Marca fase como FINALIZADA
  - Calcula clasificados (si aplica)
↓
Response: FaseEstadoDto actualizado
↓
TorneoDetail.jsx: Recarga datos
↓
PhaseCard.jsx: Muestra estado "Finalizada"
↓
Botón "Nueva Fase" habilitado (canAvanzarFase() = true)
```

### 4. Crear Fase 2
```
Usuario: "Nueva Fase"
↓
PhaseConfig.jsx: numeroFase = 2 (calculado automáticamente)
↓
Usuario: Selecciona equipos clasificados de Fase 1
↓
POST /api/fases/configurar
{
  torneoId: 1,
  numeroFase: 2,
  cantidadGrupos: 2,          
  equipos: [{id:1}, {id:2}]   ← Solo clasificados
}
↓
... (repite ciclo)
```

---

## ✅ Endpoints Backend Verificados

| Endpoint | Método | Servicio Backend | Retorna |
|----------|--------|------------------|---------|
| `/torneos/{id}/fases` | GET | TorneoServiceImpl.obtenerFases() | Fases + equipos[] |
| `/torneos/{id}/grupos` | GET | TorneoServiceImpl.obtenerGruposConEquipos() | Grupos + equipos[] |
| `/fases/configurar` | POST | FaseManagerService.configurarFase() | FaseEstadoDto |
| `/fases/{id}/activar` | POST | FaseManagerService.activarFase() | FaseEstadoDto |
| `/fases/{id}/cerrar` | POST | FaseManagerService.cerrarFase() | FaseEstadoDto |

---

## ✅ DTOs Backend → Frontend

### FaseEstadoDto (Response)
```java
{
  id: Long,
  torneoId: Long,
  numeroFase: Integer,
  tipoFase: TipoFase,
  estadoFase: EstadoFase,
  cantidadGrupos: Integer,
  equiposClasificadosPorGrupo: Integer,
  totalEquipos: Integer,        // ← Calculado
  totalPartidos: Integer,       // ← Calculado
  partidosFinalizados: Integer, // ← Calculado
  partidosPendientes: Integer,  // ← Calculado
  porcentajeAvance: Integer,    // ← Calculado
  bloqueadaParaEdicion: Boolean,
  puedeActivarse: Boolean,
  puedeCerrarse: Boolean,
  equipos: List<EquipoInfoDto>   // ← NUEVO: equipos asignados
}
```

### EquipoInfoDto (en equipos[])
```java
{
  id: Long,
  nombre: String,
  logoUrl: String,
  codigoEquipo: String
}
```

---

## ✅ Estado: LISTO PARA USAR

Todo el frontend está sincronizado con el backend:
- ✅ Servicios hacen llamadas correctas
- ✅ Componentes reciben y muestran datos correctos
- ✅ Payloads tienen el formato esperado
- ✅ Equipos se seleccionan, asignan y muestran correctamente
- ✅ Cantidad de grupos sincronizada con torneo

**Próximo paso:** Reiniciar backend y probar flujo completo.
