# Integración Frontend-Backend: Flujo de Fases y Equipos

## Resumen de Cambios Realizados

### 1. Componentes Modificados

#### TorneoDetail.jsx
- **Cambio**: Ahora pasa `teams` y `grupos` al componente `PhaseConfig`
- **Líneas modificadas**: ~398-402
- **Props agregadas**:
  ```jsx
  teams={teams}
  grupos={grupos}
  ```

#### PhaseConfig.jsx
- **Cambios mayores**:
  1. Recibe nuevas props: `teams` y `grupos`
  2. Agrega estado para equipos seleccionados: `selectedEquipos`
  3. Agrega estado para grupos expandidos: `expandedGrupos`
  4. Incluye UI para seleccionar equipos desde grupos
  5. Envía equipos seleccionados al backend en la configuración

- **Nuevas funciones**:
  - `toggleGrupo(grupoId)`: Expande/colapsa un grupo
  - `toggleEquipo(equipo)`: Selecciona/deselecciona un equipo
  - `selectAllFromGrupo(grupoEquipos)`: Selecciona todos los equipos de un grupo

- **Payload enviado al backend**:
  ```json
  {
    "torneoId": 1,
    "numeroFase": 1,
    "tipoFase": "GRUPOS",
    "configuracionGrupos": {
      "cantidadGrupos": 2,
      "equiposClasificadosPorGrupo": 2,
      "metodoSorteo": "ALEATORIO"
    },
    "formatoEncuentro": "SOLO_IDA",
    "fechaInicio": "2024-01-01",
    "fechaFin": "2024-02-01",
    "equipos": [
      { "id": 1 },
      { "id": 2 },
      { "id": 3 },
      { "id": 4 }
    ]
  }
  ```

#### PhaseCard.jsx
- **Cambio**: Muestra equipos asignados a la fase
- **Sección agregada**: "Equipos en esta fase" con badges de equipos
- **Espera del backend**: `phase.equipos` array con objetos de equipo

---

## Flujo de Datos Esperado

### Frontend → Backend

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  TorneoDetail   │────→│   PhaseConfig    │────→│   Backend API   │
│                 │     │                  │     │   POST /fases/  │
│  - teams        │     │  - grupos        │     │   configurar    │
│  - grupos       │     │  - selectedEquipos│    │                 │
└─────────────────┘     └──────────────────┘     └─────────────────┘
```

### Backend → Frontend

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   Backend API   │────→│  TorneoDetail    │────→│   PhaseCard     │
│   GET /torneos/ │     │                  │     │                 │
│   {id}/fases    │     │  - phases[]      │     │  - phase.equipos│
└─────────────────┘     └──────────────────┘     └─────────────────┘
```

---

## Requerimientos del Backend

### Endpoint: POST /fases/configurar

**Debe aceptar**:
```json
{
  "torneoId": number,
  "numeroFase": number,
  "tipoFase": "GRUPOS" | "ELIMINACION_DIRECTA",
  "configuracionGrupos": {
    "cantidadGrupos": number,
    "equiposClasificadosPorGrupo": number,
    "metodoSorteo": "ALEATORIO" | "MANUAL" | "POR_POTENCIA"
  },
  "formatoEncuentro": "SOLO_IDA" | "IDA_Y_VUELTA",
  "fechaInicio": "YYYY-MM-DD",
  "fechaFin": "YYYY-MM-DD",
  "equipos": [
    { "id": number },
    ...
  ]
}
```

**Debe crear**:
1. La fase con los datos proporcionados
2. Relaciones entre la fase y los equipos proporcionados
3. Tabla intermedia o campo que vincule equipos con fases

### Endpoint: GET /torneos/{id}/fases

**Debe retornar**:
```json
[
  {
    "id": 1,
    "numeroFase": 1,
    "tipoFase": "GRUPOS",
    "estado": "CONFIGURACION",
    "equipos": [
      {
        "id": 1,
        "nombre": "Equipo A",
        "logoUrl": "https://..."
      },
      {
        "id": 2,
        "nombre": "Equipo B",
        "logoUrl": "https://..."
      }
    ],
    "cantidadGrupos": 2,
    "equiposClasificadosPorGrupo": 2,
    "formatoEncuentro": "SOLO_IDA",
    "totalEquipos": 4,
    "totalPartidos": 12,
    "partidosFinalizados": 0,
    "partidosPendientes": 12,
    "porcentajeAvance": 0
  }
]
```

---

## Estructura de Datos del Backend

### Entidades Requeridas

```java
// Fase.java
@Entity
public class Fase {
    @Id
    @GeneratedValue
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "torneo_id")
    private Torneo torneo;
    
    private Integer numeroFase;
    private String tipoFase; // GRUPOS, ELIMINACION_DIRECTA
    private String estado; // CONFIGURACION, EN_CURSO, FINALIZADA
    
    @ManyToMany
    @JoinTable(
        name = "fase_equipos",
        joinColumns = @JoinColumn(name = "fase_id"),
        inverseJoinColumns = @JoinColumn(name = "equipo_id")
    )
    private List<Equipo> equipos;
    
    // configuracionGrupos como JSON o entidad separada
    private Integer cantidadGrupos;
    private Integer equiposClasificadosPorGrupo;
    private String metodoSorteo;
    private String formatoEncuentro;
    
    private LocalDate fechaInicio;
    private LocalDate fechaFin;
}
```

### Repository

```java
@Repository
public interface FaseRepository extends JpaRepository<Fase, Long> {
    List<Fase> findByTorneoIdOrderByNumeroFaseAsc(Long torneoId);
    
    @Query("SELECT f FROM Fase f LEFT JOIN FETCH f.equipos WHERE f.torneo.id = :torneoId")
    List<Fase> findByTorneoIdWithEquipos(@Param("torneoId") Long torneoId);
}
```

---

## Flujo de Usuario Completo

```
1. Usuario entra a TorneoDetail
   └─→ Ve equipos inscritos, grupos generados, fases existentes

2. Usuario hace clic en "Nueva Fase"
   └─→ Se abre PhaseConfig con:
       - Formulario de configuración de fase
       - Sección de selección de equipos (desde grupos)

3. Usuario configura la fase:
   a. Selecciona tipo de fase (GRUPOS/ELIMINACION)
   b. Configura cantidad de grupos
   c. Expande grupos disponibles
   d. Selecciona equipos individuales o todos de un grupo
   e. Define fechas y formato

4. Usuario guarda la fase
   └─→ Frontend envía: configuración + array de equipos seleccionados
   └─→ Backend crea: fase + relaciones con equipos

5. Usuario ve la fase creada
   └─→ PhaseCard muestra:
       - Información de la fase
       - Lista de equipos asignados (con logos)
       - Métricas de la fase

6. Usuario puede activar la fase
   └─→ Estado cambia: CONFIGURACION → EN_CURSO
   └─→ Equipos quedan bloqueados para la fase
```

---

## Validaciones Recomendadas (Backend)

1. **Equipos pertenecen al torneo**: Validar que todos los equipos enviados estén inscritos en el torneo
2. **Cantidad mínima de equipos**: Según tipo de fase (ej: mínimo 2 para eliminación directa)
3. **Equipos no duplicados**: Validar que no haya equipos repetidos en la lista
4. **Fechas válidas**: Fecha fin > fecha inicio, y dentro del rango del torneo
5. **Número de fase único**: No permitir duplicados de numeroFase por torneo

---

## Manejo de Errores

### Frontend
- Muestra mensaje si no hay grupos generados (amarillo warning)
- Muestra mensaje si no se seleccionaron equipos (amarillo warning)
- Deshabilita botón de guardar si faltan datos requeridos

### Backend
- Retorna 400 si faltan equipos obligatorios
- Retorna 400 si equipos no pertenecen al torneo
- Retorna 409 si ya existe fase con ese número
- Retorna 422 si validación de negocio falla

---

## Estado Actual del Frontend

✅ **Completado**:
- TorneoDetail pasa equipos y grupos a PhaseConfig
- PhaseConfig permite seleccionar equipos de grupos
- PhaseConfig envía equipos al backend
- PhaseCard muestra equipos de la fase
- Flujo de datos conectado correctamente

⏳ **Pendiente (Backend)**:
- Aceptar array de equipos en POST /fases/configurar
- Crear relación ManyToMany entre Fase y Equipo
- Retornar equipos en GET /torneos/{id}/fases
- Implementar validaciones de negocio

---

## Próximos Pasos

1. **Backend**: Implementar cambios en API según este documento
2. **Testing**: Verificar flujo completo con datos reales
3. **Optimización**: Agregar loading states y manejo de errores específicos
4. **Features adicionales**: Editar fase, reordenar equipos, etc.

---

## Notas Técnicas

- El frontend envía `{ id: number }` para cada equipo, el backend puede expandir a objeto completo
- Los grupos del frontend (`grupos`) vienen de `GET /torneos/{id}/grupos`
- Los equipos en grupos ya tienen estructura: `{ id, nombre, logoUrl, ... }`
- La selección de equipos es opcional pero recomendada (warning si está vacía)
