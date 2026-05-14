# GolSystem V2 - Frontend ⚽🚀

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-443E38?style=for-the-badge&logo=react&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-0055FF?style=for-the-badge&logo=framer&logoColor=white)

Aplicación frontend moderna para gestión deportiva, construida con React y tecnologías de vanguardia.

## Características

- **UI Futurista**: Diseño inspirado en apps deportivas premium (365Scores, Sofascore)
- **Responsive**: Mobile-first, se adapta a todos los dispositivos
- **Modular**: Arquitectura por dominios con componentes reutilizables
- **Animaciones**: Transiciones suaves con Framer Motion
- **Estado Global**: Gestión con Zustand
- **Tipo App Deportiva**: Interfaz profesional con estadísticas en tiempo real

## Tecnologías

- **React 18** + **Vite** - Framework y bundler
- **React Router DOM** - Navegación SPA
- **Tailwind CSS** - Estilos con diseño futurista
- **Framer Motion** - Animaciones y transiciones
- **Zustand** - Estado global
- **Axios** - Cliente HTTP
- **Lucide React** - Iconos modernos

## Estructura del Proyecto

```
src/
|
|-- components/
|   |-- ui/           # Componentes UI reutilizables
|   |-- layout/       # Layout principal (Sidebar, Header, MainContent)
|   |-- shared/       # Componentes de negocio (MatchCard, TournamentCard, etc.)
|
|-- pages/
|   |-- dashboard/    # Dashboard principal
|   |-- torneos/      # Gestión de torneos
|   |-- equipos/      # Gestión de equipos
|   |-- jugadores/    # Gestión de jugadores
|   |-- partidos/     # Gestión de partidos
|   |-- historicos/   # Estadísticas históricas
|
|-- services/         # Servicios de API
|-- hooks/           # Custom hooks
|-- store/           # Estado global (Zustand)
|-- routes/          # Configuración de rutas
|-- utils/           # Utilidades
```

## Instalación

1. Clonar el repositorio:
```bash
git clone <repository-url>
cd GolSystemV2/Frontend
```

2. Instalar dependencias:
```bash
npm install
```

3. Configurar variables de entorno:
```bash
# Crear archivo .env.local
VITE_API_URL=http://localhost:8080/api
```

4. Iniciar aplicación:
```bash
npm run dev
```

## Scripts Disponibles

- `npm run dev` - Iniciar servidor de desarrollo
- `npm run build` - Construir para producción
- `npm run preview` - Previsualizar build de producción
- `npm run lint` - Ejecutar ESLint

## Características Principales

### Dashboard
- Vista general con estadísticas en tiempo real
- Accesos rápidos a todas las funcionalidades
- Cards animadas con información clave

### Torneos
- Creación y gestión de torneos
- Fases, grupos y tabla de posiciones
- Configuración flexible de reglas

### Equipos
- Gestión completa de equipos
- Plantillas y alineaciones
- Estadísticas detalladas

### Jugadores
- Registro y gestión de jugadores
- Estadísticas individuales
- Historial de partidos

### Partidos
- Vista tipo marcador profesional
- Gestión en tiempo real
- Timeline de eventos
- Alineación visual (cancha)

### Históricos
- Campeones y trofeos
- Goleadores y récords
- Estadísticas históricas

## Componentes Clave

- **MatchCard** - Cards de partidos con diseño moderno
- **TournamentCard** - Cards de torneos con progreso
- **LineupField** - Visualización de alineaciones en cancha
- **MatchTimeline** - Timeline de eventos del partido
- **StatsPanel** - Panel de estadísticas animadas

## Diseño

- **Tema**: Oscuro con acentos neón
- **Colores**: Verde neón, azul eléctrico, amarillo, rojo
- **Efectos**: Glassmorphism, gradientes, animaciones suaves
- **Tipografía**: Sans-serif moderna y legible

## Conexión con Backend

La aplicación está configurada para conectarse con el backend Spring Boot:

```javascript
// src/services/api.js
const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})
```

## Servicios de API

- `tournamentService` - Gestión de torneos
- `teamService` - Gestión de equipos
- `playerService` - Gestión de jugadores
- `matchService` - Gestión de partidos
- `historicalService` - Datos históricos

## Estado Global

Uso de Zustand para gestión del estado:

```javascript
// src/store/uiStore.js
export const useUIStore = create((set) => ({
  isSidebarOpen: false,
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  // ... otros estados
}))
```

## Rutas

- `/dashboard` - Dashboard principal
- `/torneos` - Lista de torneos
- `/torneos/crear` - Crear torneo
- `/torneos/:id` - Detalle de torneo
- `/equipos` - Lista de equipos
- `/equipos/crear` - Crear equipo
- `/equipos/:id` - Detalle de equipo
- `/jugadores` - Lista de jugadores
- `/jugadores/crear` - Crear jugador
- `/jugadores/:id` - Detalle de jugador
- `/partidos` - Lista de partidos
- `/partidos/:id` - Detalle de partido
- `/historicos` - Estadísticas históricas

## Contribución

1. Fork del proyecto
2. Crear feature branch (`git checkout -b feature/amazing-feature`)
3. Commit cambios (`git commit -m 'Add amazing feature'`)
4. Push al branch (`git push origin feature/amazing-feature`)
5. Abrir Pull Request

## Licencia

Este proyecto está bajo licencia MIT.

---

**GolSystem V2** - Sistema de Gestión Deportiva Premium
