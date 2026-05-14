import { tournamentService } from './tournamentService'
import { teamService } from './teamService'
import { playerService } from './playerService'
import { matchService } from './matchService'

export const databaseSeeder = {
  // Crear un torneo completo de prueba
  async createCompleteTournament() {
    try {
      console.log('Iniciando creación de torneo completo...')

      // 1. Crear torneo
      const tournamentData = {
        nombre: 'Copa Municipal 2024',
        categoria: 'MASCULINO',
        tipo: 'LIGA',
        estado: 'CONFIGURACION',
        fechaInicio: '2024-01-15',
        fechaFin: '2024-03-15',
        descripcion: 'Torneo municipal de fútbol aficionado',
        fase: 'GRUPOS',
        cantidadDeGrupos: 4,
        reglas: {
          puntosGanado: 3,
          puntosEmpatado: 1,
          puntosPerdido: 0,
          maxJugadoresPorEquipo: 18,
          minJugadoresPorEquipo: 11
        }
      }

      const tournament = await tournamentService.create(tournamentData)
      console.log('Torneo creado:', tournament)

      // 2. Crear equipos
      const teamsData = [
        {
          codigoEquipo: 'FCM001',
          nombre: 'Fútbol Club Municipal',
          nombreCorto: 'FC Municipal',
          colores: ['#FF0000', '#FFFFFF'],
          estado: 'ACTIVO'
        },
        {
          codigoEquipo: 'DEP002',
          nombre: 'Deportivo La Paz',
          nombreCorto: 'Deportivo',
          colores: ['#0000FF', '#FFFF00'],
          estado: 'ACTIVO'
        },
        {
          codigoEquipo: 'ATL003',
          nombre: 'Atlético Nacional',
          nombreCorto: 'Atlético',
          colores: ['#00FF00', '#000000'],
          estado: 'ACTIVO'
        },
        {
          codigoEquipo: 'JUV004',
          nombre: 'Juventud Unida',
          nombreCorto: 'Juventud',
          colores: ['#FF00FF', '#00FFFF'],
          estado: 'ACTIVO'
        },
        {
          codigoEquipo: 'SPR005',
          nombre: 'Sporting Club',
          nombreCorto: 'Sporting',
          colores: ['#FFA500', '#800080'],
          estado: 'ACTIVO'
        },
        {
          codigoEquipo: 'UNI006',
          nombre: 'Unión Central',
          nombreCorto: 'Unión',
          colores: ['#800000', '#C0C0C0'],
          estado: 'ACTIVO'
        }
      ]

      const teams = []
      for (const teamData of teamsData) {
        const team = await teamService.create(teamData)
        teams.push(team)
        console.log('Equipo creado:', team.nombre)
      }

      // 3. Crear jugadores para cada equipo
      const playersData = [
        // FC Municipal
        [
          { documentoIdentidad: '1000001', nombres: 'Carlos', apellidos: 'Rodríguez', fechaNacimiento: '1990-05-15', posicion: 'DELANTERO', numeroCamiseta: 9 },
          { documentoIdentidad: '1000002', nombres: 'Diego', apellidos: 'Martínez', fechaNacimiento: '1988-03-20', posicion: 'DELANTERO', numeroCamiseta: 10 },
          { documentoIdentidad: '1000003', nombres: 'Juan', apellidos: 'García', fechaNacimiento: '1992-07-10', posicion: 'MEDIOCAMPISTA', numeroCamiseta: 8 },
          { documentoIdentidad: '1000004', nombres: 'Luis', apellidos: 'Hernández', fechaNacimiento: '1991-11-25', posicion: 'DEFENSA', numeroCamiseta: 4 },
          { documentoIdentidad: '1000005', nombres: 'Roberto', apellidos: 'López', fechaNacimiento: '1989-09-12', posicion: 'PORTERO', numeroCamiseta: 1 }
        ],
        // Deportivo La Paz
        [
          { documentoIdentidad: '2000001', nombres: 'Pedro', apellidos: 'Sánchez', fechaNacimiento: '1993-01-08', posicion: 'DELANTERO', numeroCamiseta: 11 },
          { documentoIdentidad: '2000002', nombres: 'Miguel', apellidos: 'Torres', fechaNacimiento: '1990-06-18', posicion: 'MEDIOCAMPISTA', numeroCamiseta: 7 },
          { documentoIdentidad: '2000003', nombres: 'Antonio', apellidos: 'Ramírez', fechaNacimiento: '1991-12-03', posicion: 'DEFENSA', numeroCamiseta: 5 },
          { documentoIdentidad: '2000004', nombres: 'Francisco', apellidos: 'Vargas', fechaNacimiento: '1988-08-22', posicion: 'PORTERO', numeroCamiseta: 12 },
          { documentoIdentidad: '2000005', nombres: 'Javier', apellidos: 'Castro', fechaNacimiento: '1992-04-30', posicion: 'DELANTERO', numeroCamiseta: 9 }
        ],
        // Atlético Nacional
        [
          { documentoIdentidad: '3000001', nombres: 'Gabriel', apellidos: 'Mendoza', fechaNacimiento: '1989-02-14', posicion: 'DELANTERO', numeroCamiseta: 10 },
          { documentoIdentidad: '3000002', nombres: 'Ricardo', apellidos: 'Silva', fechaNacimiento: '1991-07-28', posicion: 'MEDIOCAMPISTA', numeroCamiseta: 8 },
          { documentoIdentidad: '3000003', nombres: 'Andrés', apellidos: 'Díaz', fechaNacimiento: '1990-10-15', posicion: 'DEFENSA', numeroCamiseta: 3 },
          { documentoIdentidad: '3000004', nombres: 'Sebastián', apellidos: 'Morales', fechaNacimiento: '1992-12-20', posicion: 'PORTERO', numeroCamiseta: 1 },
          { documentoIdentidad: '3000005', nombres: 'Felipe', apellidos: 'Rojas', fechaNacimiento: '1993-05-06', posicion: 'MEDIOCAMPISTA', numeroCamiseta: 6 }
        ],
        // Juventud Unida
        [
          { documentoIdentidad: '4000001', nombres: 'Martín', apellidos: 'Ortiz', fechaNacimiento: '1990-03-25', posicion: 'DELANTERO', numeroCamiseta: 9 },
          { documentoIdentidad: '4000002', nombres: 'Daniel', apellidos: 'Gutiérrez', fechaNacimiento: '1991-09-17', posicion: 'MEDIOCAMPISTA', numeroCamiseta: 10 },
          { documentoIdentidad: '4000003', nombres: 'Pablo', apellidos: 'Núñez', fechaNacimiento: '1989-11-30', posicion: 'DEFENSA', numeroCamiseta: 4 },
          { documentoIdentidad: '4000004', nombres: 'Adrián', apellidos: 'Flores', fechaNacimiento: '1992-06-12', posicion: 'PORTERO', numeroCamiseta: 1 },
          { documentoIdentidad: '4000005', nombres: 'Santiago', apellidos: 'Reyes', fechaNacimiento: '1993-08-07', posicion: 'DELANTERO', numeroCamiseta: 11 }
        ],
        // Sporting Club
        [
          { documentoIdentidad: '5000001', nombres: 'Víctor', apellidos: 'Alvarez', fechaNacimiento: '1988-04-02', posicion: 'DELANTERO', numeroCamiseta: 7 },
          { documentoIdentidad: '5000002', nombres: 'Oscar', apellidos: 'Romero', fechaNacimiento: '1990-10-28', posicion: 'MEDIOCAMPISTA', numeroCamiseta: 8 },
          { documentoIdentidad: '5000003', nombres: 'Eduardo', apellidos: 'Pérez', fechaNacimiento: '1991-01-15', posicion: 'DEFENSA', numeroCamiseta: 2 },
          { documentoIdentidad: '5000004', nombres: 'César', apellidos: 'Jiménez', fechaNacimiento: '1989-07-22', posicion: 'PORTERO', numeroCamiseta: 12 },
          { documentoIdentidad: '5000005', nombres: 'Hugo', apellidos: 'Soto', fechaNacimiento: '1992-12-09', posicion: 'DELANTERO', numeroCamiseta: 9 }
        ],
        // Unión Central
        [
          { documentoIdentidad: '6000001', nombres: 'Julio', apellidos: 'Mendoza', fechaNacimiento: '1990-05-18', posicion: 'DELANTERO', numeroCamiseta: 10 },
          { documentoIdentidad: '6000002', nombres: 'Raúl', apellidos: 'Castillo', fechaNacimiento: '1991-08-11', posicion: 'MEDIOCAMPISTA', numeroCamiseta: 5 },
          { documentoIdentidad: '6000003', nombres: 'Fernando', apellidos: 'Herrera', fechaNacimiento: '1989-02-26', posicion: 'DEFENSA', numeroCamiseta: 3 },
          { documentoIdentidad: '6000004', nombres: 'Ismael', apellidos: 'Medina', fechaNacimiento: '1992-09-14', posicion: 'PORTERO', numeroCamiseta: 1 },
          { documentoIdentidad: '6000005', nombres: 'Gustavo', apellidos: 'Cruz', fechaNacimiento: '1993-03-07', posicion: 'MEDIOCAMPISTA', numeroCamiseta: 6 }
        ]
      ]

      const allPlayers = []
      for (let i = 0; i < teams.length; i++) {
        const team = teams[i]
        const teamPlayers = playersData[i]
        
        for (const playerData of teamPlayers) {
          const player = await playerService.create({
            ...playerData,
            equipoId: team.id,
            estado: 'ACTIVO'
          })
          allPlayers.push(player)
          console.log(`Jugador creado para ${team.nombre}: ${player.nombres} ${player.apellidos}`)
        }
      }

      // 4. Iniciar el torneo
      await tournamentService.start(tournament.id)
      console.log('Torneo iniciado')

      // 5. Crear partidos (todos contra todos - liga simple)
      const matches = []
      const currentDate = new Date('2024-01-15')
      
      for (let i = 0; i < teams.length; i++) {
        for (let j = i + 1; j < teams.length; j++) {
          const matchData = {
            torneoId: tournament.id,
            equipoLocalId: teams[i].id,
            equipoVisitanteId: teams[j].id,
            fechaProgramada: currentDate.toISOString().split('T')[0],
            horaProgramada: '16:00',
            estado: 'PROGRAMADO',
            fase: 'GRUPAL',
            grupo: 'A'
          }
          
          const match = await matchService.create(matchData)
          matches.push(match)
          console.log(`Partido creado: ${teams[i].nombre} vs ${teams[j].nombre}`)
          
          // Incrementar fecha para el siguiente partido
          currentDate.setDate(currentDate.getDate() + 3)
        }
      }

      // 6. Simular algunos resultados
      const resultsToSimulate = Math.min(6, matches.length)
      for (let i = 0; i < resultsToSimulate; i++) {
        const match = matches[i]
        const golesLocal = Math.floor(Math.random() * 4)
        const golesVisitante = Math.floor(Math.random() * 4)
        
        await matchService.start(match.id)
        await matchService.finish(match.id, golesLocal, golesVisitante)
        
        console.log(`Resultado simulado: ${match.equipoLocal.nombre} ${golesLocal} - ${golesVisitante} ${match.equipoVisitante.nombre}`)
      }

      console.log('¡Torneo completo creado con éxito!')
      return {
        tournament,
        teams,
        players: allPlayers,
        matches
      }

    } catch (error) {
      console.error('Error creando torneo completo:', error)
      throw error
    }
  },

  // Limpiar todos los datos (con cuidado)
  async clearAllData() {
    try {
      console.log('Limpiando todos los datos...')
      
      // Eliminar en orden inverso para evitar restricciones de clave foránea
      const matches = await matchService.getAll()
      for (const match of matches) {
        await matchService.delete(match.id)
      }
      
      const players = await playerService.getAll()
      for (const player of players) {
        await playerService.delete(player.id)
      }
      
      const teams = await teamService.getAll()
      for (const team of teams) {
        await teamService.delete(team.id)
      }
      
      const tournaments = await tournamentService.getAll()
      for (const tournament of tournaments) {
        await tournamentService.delete(tournament.id)
      }
      
      console.log('Datos eliminados correctamente')
    } catch (error) {
      console.error('Error eliminando datos:', error)
      throw error
    }
  },

  // Verificar estado actual de la base de datos
  async checkDatabaseStatus() {
    try {
      const tournaments = await tournamentService.getAll()
      const teams = await teamService.getAll()
      const players = await playerService.getAll()
      const matches = await matchService.getAll()
      
      return {
        tournaments: tournaments.length,
        teams: teams.length,
        players: players.length,
        matches: matches.length,
        details: {
          tournaments,
          teams,
          players,
          matches
        }
      }
    } catch (error) {
      console.error('Error verificando estado de la base de datos:', error)
      throw error
    }
  }
}
