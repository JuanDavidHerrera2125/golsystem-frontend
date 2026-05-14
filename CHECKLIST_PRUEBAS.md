# CHECKLIST DE PRUEBAS - Sistema GolSystem V2
## Fecha: 19 de Abril 2026

---

## 🚀 PREPARACIÓN PARA PRUEBAS DE INTEGRACIÓN

### 1. Pre-requisitos

- [ ] Backend compilado sin errores (`./mvnw clean compile`)
- [ ] Base de datos migrada (tablas `cronometro_partido`, `evento_partido` actualizada)
- [ ] Backend ejecutándose (`./mvnw spring-boot:run`)
- [ ] Frontend ejecutándose (`npm run dev`)
- [ ] CORS configurado en backend para permitir `localhost:5173`

### 2. Endpoints a Verificar

Ejecutar estos comandos curl para verificar que el backend responde:

```bash
# Test de salud
curl http://localhost:8080/api/torneos

# Test cronometro
curl http://localhost:8080/api/partidos/1/estado-cronometro

# Test jugadores por equipo
curl http://localhost:8080/api/jugadores/equipo/1

# Test sanciones
curl http://localhost:8080/api/sanciones/torneo/1/activas
```

---

## 🧪 FLUJO DE PRUEBAS COMPLETO

### Fase 1: Crear Torneo de Prueba

- [ ] Crear torneo "Liga Test"
- [ ] Configurar: 4 equipos, 2 grupos, 2 equipos por grupo
- [ ] Agregar equipos: A, B, C, D
- [ ] Inscribir jugadores en cada equipo (mínimo 5 por equipo)

### Fase 2: Configurar Fase 1

- [ ] Ir a pestaña "Fases"
- [ ] Click "Configurar Mundo"
- [ ] Configurar:
  - Tipo: Fase de Grupos
  - Grupos: 2
  - Equipos por grupo: 2
  - Clasifican: 1 por grupo
  - Formato: Solo Ida
- [ ] Guardar configuración

### Fase 3: Generar Grupos y Partidos

- [ ] Verificar que se generaron 2 grupos (Grupo A, Grupo B)
- [ ] Verificar partidos:
  - Grupo A: A vs B
  - Grupo B: C vs D
- [ ] Ir a pestaña "Partidos"
- [ ] Verificar botones "Gestionar" en cada partido

### Fase 4: Probar Match Center - Partido A vs B

- [ ] Click "Gestionar" en partido A vs B
- [ ] **Test Cronometro:**
  - [ ] Click "INICIAR" → Estado: EN_JUEGO
  - [ ] Verificar tiempo comienza a correr
  - [ ] Esperar 10 segundos, verificar persistencia (recargar página, tiempo debe mantenerse)
  - [ ] Click "PAUSAR" → Estado: PAUSADO
  - [ ] Click "REANUDAR" → Estado: EN_JUEGO
- [ ] **Test Goles:**
  - [ ] Click "GOL" del lado de Equipo A
  - [ ] Seleccionar jugador de Equipo A
  - [ ] Seleccionar tipo de gol: Normal
  - [ ] Click "Confirmar"
  - [ ] Verificar que aparece en Timeline: "15' - Gol Equipo A - Juan Pérez"
  - [ ] Verificar marcador: Equipo A 1 - 0 Equipo B
  - [ ] Registrar segundo gol para Equipo B
- [ ] **Test Tarjetas:**
  - [ ] Click "TARJETA AMARILLA" del lado de Equipo A
  - [ ] Seleccionar jugador
  - [ ] Verificar que aparece en Timeline
  - [ ] Click "TARJETA ROJA" del lado de Equipo B
  - [ ] Seleccionar jugador
  - [ ] Verificar que aparece en Timeline + Sanción automática creada
- [ ] **Test Finalizar:**
  - [ ] Click "FINALIZAR"
  - [ ] Confirmar resultado
  - [ ] Verificar estado del partido: FINALIZADO

### Fase 5: Verificar Sanciones

- [ ] Ir a pestaña "Equipos"
- [ ] Verificar panel "Sanciones"
- [ ] Confirmar que aparece el jugador con tarjeta roja
- [ ] Verificar: "Suspendido 1 partido"
- [ ] Verificar indicador de jugador no elegible para siguiente partido

### Fase 6: Verificar Goleadores

- [ ] En pestaña "Equipos"
- [ ] Verificar tabla "Goleadores"
- [ ] Confirmar que aparecen los jugadores que hicieron goles
- [ ] Verificar cantidad de goles correcta
- [ ] Verificar equipo al que pertenecen

### Fase 7: Completar Segundo Partido

- [ ] Ir a pestaña "Partidos"
- [ ] Gestionar partido C vs D
- [ ] Iniciar, registrar eventos, finalizar
- [ ] Volver a pestaña "General"
- [ ] Verificar que aparece "Cerrar Fase 1" en el header

### Fase 8: Cerrar Fase 1

- [ ] Click "Cerrar Fase 1"
- [ ] Verificar cálculo automático de clasificados:
  - Grupo A: Equipo A (ganador)
  - Grupo B: Equipo C (ganador)
- [ ] Verificar que Fase 1 cambia a estado: FINALIZADA
- [ ] Verificar que aparece botón "Nueva Fase"

### Fase 9: Crear Fase 2 (Eliminatoria)

- [ ] Click "Nueva Fase"
- [ ] Configurar:
  - Tipo: Eliminatoria
  - Equipos: 2 (A y C - pre-cargados)
- [ ] Verificar restricción de fecha (debe ser después de Fase 1)
- [ ] Guardar
- [ ] Activar fase

### Fase 10: Verificar Restricciones

- [ ] Ir a Match Center de partido de Fase 2
- [ ] Verificar que jugadores suspendidos aparecen marcados
- [ ] Intentar seleccionar jugador suspendido → Debe bloquearse o mostrar advertencia

---

## 📊 RESULTADOS ESPERADOS

### Datos que deben persistir:

| Dato | Ubicación | Verificación |
|------|-----------|--------------|
| Tiempo del cronometro | BD `cronometro_partido` | Recargar página, tiempo se mantiene |
| Goles registrados | BD `evento_partido` | Timeline muestra minuto y jugador |
| Tarjetas registradas | BD `evento_partido` | Timeline + Sanciones |
| Sanciones automáticas | BD `sancion` | Panel de sanciones las muestra |
| Estado de fases | BD `fase` | Botón "Cerrar Fase" aparece cuando corresponde |
| Clasificados | Lógica de negocio | Nueva fase tiene equipos correctos |

---

## 🐛 ISSUES CONOCIDOS Y SOLUCIONES

### Issue 1: CORS Error
**Síntoma:** `Access-Control-Allow-Origin` error en consola del navegador
**Solución:** Verificar configuración CORS en backend:
```java
// WebConfig.java o application.properties
cors.allowed.origins=http://localhost:5173
```

### Issue 2: 404 Not Found
**Síntoma:** Endpoint no encontrado
**Solución:** Verificar que el backend se reinició después de los cambios

### Issue 3: Null Pointer Exception
**Síntoma:** Error 500 al registrar evento
**Solución:** Verificar que `jugadorEquipoTorneo` existe para el jugador y equipo enviados

### Issue 4: Cronometro no persiste
**Síntoma:** Tiempo se reinicia al refrescar
**Solución:** Verificar que tabla `cronometro_partido` existe y tiene registros

---

## 📝 NOTAS DE PRUEBA

**Entorno:**
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8080`
- Base de datos: PostgreSQL (verificar conexión)

**Datos de prueba sugeridos:**
- Torneo: "Liga Test 2026"
- Equipos: Barcelona, Real Madrid, Atlético, Sevilla
- Jugadores: Mínimo 5 por equipo (nombre, dorsal, posición)

**Comandos útiles:**
```bash
# Ver logs del backend
tail -f logs/spring-boot-logger.log

# Limpiar datos de prueba (¡cuidado!)
curl -X DELETE http://localhost:8080/api/torneos/{id}
```

---

## ✅ CRITERIOS DE ÉXITO

El sistema está listo para producción cuando:

- [ ] Todos los partidos se pueden gestionar en Match Center
- [ ] El cronometro persiste correctamente
- [ ] Los goles se registran con minuto y jugador
- [ ] Las tarjetas rojas generan sanciones automáticas
- [ ] Las fases se cierran automáticamente
- [ ] Los clasificados se calculan correctamente
- [ ] Las sanciones se muestran en el panel
- [ ] Los goleadores aparecen en la tabla
- [ ] Las restricciones de fechas funcionan
- [ ] No hay errores en consola del navegador

---

**Firma de aprobación:** _________________  
**Fecha:** _________________  
**Tester:** _________________
