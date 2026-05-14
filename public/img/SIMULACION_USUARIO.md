# Simulación de Interacción de Usuario - Sistema GolSystem V2

## Escenario: Liga de 4 Equipos con Fase de Grupos

### Configuración Inicial:
- **Torneo**: Liga Test
- **Equipos**: 4 equipos (A, B, C, D)
- **Fase 1**: Fase de Grupos
  - 2 grupos (A y B)
  - 2 equipos por grupo
  - Solo ida (1 partido por grupo)
- **Clasificación**: 1 por grupo + 0 mejores terceros

---

## Paso 1: Crear Fase 1

**Usuario**: Admin  
**Acción**: Configurar Fase 1

```
┌─────────────────────────────────────┐
│  Configurar Fase 1                 │
├─────────────────────────────────────┤
│  Tipo: Fase de Grupos              │
│  Grupos: 2                         │
│  Equipos por grupo: 2              │
│  Clasificados por grupo: 1         │
│  Mejores terceros: 0               │
│  Formato: Solo Ida                 │
│  Fechas: 15/04/2026 - 22/04/2026   │
└─────────────────────────────────────┘
```

**Resultado Esperado**:
- ✅ Fase 1 creada en estado "CONFIGURACION"
- ✅ Botón "Configurar Fase" visible

---

## Paso 2: Asignar Equipos y Generar Grupos

**Usuario**: Admin  
**Acción**: Inscribir equipos y generar grupos

```
Grupo A: Equipo A, Equipo B
Grupo B: Equipo C, Equipo D
```

**Partidos Generados**:
- Partido 1: Equipo A vs Equipo B
- Partido 2: Equipo C vs Equipo D

**Resultado Esperado**:
- ✅ 2 grupos creados
- ✅ 2 partidos programados
- ✅ Estado: "PROGRAMADO"

---

## Paso 3: Iniciar Torneo y Activar Fase

**Usuario**: Admin  
**Acción**: Iniciar Torneo → Activar Fase 1

```
Estado Torneo: CONFIGURACION → EN_CURSO
Estado Fase 1: CONFIGURACION → EN_CURSO
Estado Partidos: PROGRAMADO → (listos para iniciar)
```

**Resultado Esperado**:
- ✅ Botón cambia a "Ver Partidos"
- ✅ Fase 1 activa

---

## Paso 4: Árbitro Ingresa al Match Center - Partido 1

**Usuario**: Árbitro  
**Acción**: Click en "Gestionar" del Partido 1

```
┌─────────────────────────────────────────────────────────────┐
│                    MATCH CENTER                              │
├──────────────────────────┬──────────────────────────────────┤
│     EQUIPO A (LOCAL)     │      EQUIPO B (VISITANTE)        │
│                          │                                  │
│  [ESCUDO]                │                  [ESCUDO]        │
│  Equipo A                │                  Equipo B        │
│                          │                                  │
│  ┌─────────┐ ┌─────────┐ │  ┌─────────┐ ┌─────────┐        │
│  │  GOL    │ │ TARJETA │ │  │ TARJETA │ │  GOL    │        │
│  │  ⚽     │ │   🟨    │ │  │   🟨    │ │  ⚽     │        │
│  └─────────┘ └─────────┘ │  └─────────┘ └─────────┘        │
│                          │                                  │
│  MARCADOR: 0             │               MARCADOR: 0        │
│                          │                                  │
├──────────────────────────┴──────────────────────────────────┤
│                    ⏱️ 00:00                                │
│           [INICIAR] [PAUSAR] [ENTRETIEMPO] [FINALIZAR]     │
└─────────────────────────────────────────────────────────────┘
```

**Cronómetro**: 00:00 (Sin Iniciar)  
**Estado Partido**: SIN_INICIAR

---

## Paso 5: Iniciar Partido y Registrar Eventos

**Usuario**: Árbitro  
**Acción**: Click en "INICIAR"

```
⏱️ 00:00 → EN_JUEGO
Cronómetro comienza a correr
```

### Evento 1: Gol de Equipo A (Minuto 15)

**Acción**: Click en "GOL" del lado de Equipo A

```
Modal: Seleccionar Jugador
┌─────────────────────────┐
│  ¿Quién hizo el gol?    │
├─────────────────────────┤
│  Juan Pérez (#10)       │
│  Carlos López (#7)      │
│  ...                    │
└─────────────────────────┘
```

**Selección**: Juan Pérez (#10)  
**Tipo de Gol**: Normal

**Resultado**:
```
⏱️ 15:34
Equipo A Marcador: 1
Equipo B Marcador: 0

Timeline:
  15' - Gol Equipo A: Juan Pérez
```

---

### Evento 2: Tarjeta Amarilla Equipo B (Minuto 23)

**Acción**: Click en "TARJETA AMARILLA
