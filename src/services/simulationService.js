import { tournamentService } from './tournamentService';
import { teamService } from './teamService';
import { equipoTorneoService } from './equipoTorneoService';
import { playerService } from './playerService';
import { jugadorEquipoTorneoService } from './jugadorEquipoTorneoService';
import api from './api';

export const simulationService = {
  runMasterSimulation: async (onProgress) => {
    const log = (msg) => {
      console.log(`[SIMULATION] ${msg}`);
      if (onProgress) onProgress(msg);
    };

    try {
      // 1. Crear Jugadores Globales (si no existen suficientes)
      log('Verificando jugadores globales...');
      const players = await playerService.getAll();
      if (players.length < 30) {
        log('Creando 50 jugadores estrella...');
        for (let i = 1; i <= 50; i++) {
          await playerService.save({
            documentoIdentidad: `SIM${1000 + i}`,
            nombre: `Jugador`,
            apellido: `Simulado #${i}`,
            fechaNacimiento: '1995-01-01',
            activo: true
          });
        }
      }

      // 2. Crear Equipos Globales
      log('Creando equipos para la simulación...');
      const teamNames = ['Águilas Doradas', 'Leones del Norte', 'Halcones Reales', 'Tigres del Sur', 'Delfines FC', 'Lobos Plateados', 'Osos Polares', 'Panteras Negras', 'Serpientes de Oro', 'Toros Bravos'];
      const realTeams = [];
      for (const name of teamNames) {
        const team = await teamService.save({
          nombre: name,
          codigoEquipo: name.toUpperCase().replace(/\s/g, '').slice(0, 5),
          activo: true
        });
        realTeams.push(team);
      }

      // --- MUNDO 1: LIGA PROFESIONAL (LIGA) ---
      log('MUNDO 1: Creando Liga Profesional...');
      const liga = await tournamentService.save({
        nombre: 'Liga Profesional Clausura',
        categoria: 'PROFESIONAL',
        descripcion: 'Torneo de alto rendimiento con 10 equipos.',
        cantidadDeGrupos: 1,
        minJugadores: 1,
        maxJugadores: 20,
        estado: 'CONFIGURACION'
      });

      log('Inscribiendo equipos en la Liga...');
      for (const team of realTeams) {
        await equipoTorneoService.inscribirEquipo(liga.id, team.id);
      }

      log('Generando Grupos y Fixture para la Liga...');
      await tournamentService.generateGroups(liga.id, 'SOLO_IDA');
      
      const ligaMatches = await tournamentService.getMatches(liga.id);
      log(`Simulando resultados para ${ligaMatches.length} partidos de la Liga...`);
      for (let i = 0; i < Math.min(ligaMatches.length, 10); i++) {
        const match = ligaMatches[i];
        const gL = Math.floor(Math.random() * 4);
        const gV = Math.floor(Math.random() * 4);
        await api.post(`/encuentros/${match.id}/resultado?golesLocal=${gL}&golesVisitante=${gV}`);
      }

      // --- MUNDO 2: TORNEO JUVENIL (GRUPOS) ---
      log('MUNDO 2: Creando Torneo Juvenil...');
      const juvenil = await tournamentService.save({
        nombre: 'Copa Futurito Sub-17',
        categoria: 'AFICIONADO',
        descripcion: 'Torneo de formación con 2 grupos.',
        cantidadDeGrupos: 2,
        minJugadores: 1,
        maxJugadores: 15,
        estado: 'CONFIGURACION'
      });

      for (let i = 0; i < 8; i++) {
        await equipoTorneoService.inscribirEquipo(juvenil.id, realTeams[i].id);
      }

      await tournamentService.generateGroups(juvenil.id, 'SOLO_IDA');
      
      const juvenilMatches = await tournamentService.getMatches(juvenil.id);
      log(`Simulando fase de grupos juvenil (${juvenilMatches.length} partidos)...`);
      for (const match of juvenilMatches) {
        const gL = Math.floor(Math.random() * 3);
        const gV = Math.floor(Math.random() * 3);
        await api.post(`/encuentros/${match.id}/resultado?golesLocal=${gL}&golesVisitante=${gV}`);
      }

      // Finalizar torneo juvenil para que el trigger corone al campeón
      log('Finalizando Torneo Juvenil...');
      await api.put(`/torneos/${juvenil.id}/finalizar`);

      log('SIMULACIÓN MAESTRA COMPLETADA CON ÉXITO.');
      return true;
    } catch (error) {
      log(`ERROR EN SIMULACIÓN: ${error.message}`);
      throw error;
    }
  }
};
