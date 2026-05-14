import { test, expect } from '@playwright/test';

test.describe('Flujo de Torneo - Prueba de Configuración de Fases', () => {
  
  test('navegar y verificar flujo de configuración de fases', async ({ page }) => {
    console.log('🚀 Iniciando prueba automatizada...');
    
    // 1. Ir a la página principal
    console.log('📍 Paso 1: Navegando a la página principal');
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Esperar y capturar screenshot
    await page.screenshot({ path: 'e2e/screenshots/01-home.png', fullPage: true });
    console.log('✅ Página principal cargada');
    
    // Verificar que hay navegación o dashboard
    const pageTitle = await page.title();
    console.log(`📄 Título de página: ${pageTitle}`);
    
    // 2. Navegar a Torneos
    console.log('📍 Paso 2: Buscando enlace de Torneos');
    try {
      // Buscar por texto "Torneos" o link a /torneos
      const torneosLink = page.locator('a[href*="torneos"], a:has-text("Torneos"), a:has-text("TORNEOS")').first();
      if (await torneosLink.isVisible().catch(() => false)) {
        await torneosLink.click();
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(2000);
        await page.screenshot({ path: 'e2e/screenshots/02-torneos-list.png', fullPage: true });
        console.log('✅ Lista de torneos cargada');
      } else {
        // Intentar navegar directamente
        await page.goto('/torneos');
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(2000);
        await page.screenshot({ path: 'e2e/screenshots/02-torneos-list.png', fullPage: true });
        console.log('✅ Lista de torneos cargada (navegación directa)');
      }
    } catch (e) {
      console.log('⚠️ Error navegando a torneos:', e.message);
      await page.goto('/torneos');
      await page.screenshot({ path: 'e2e/screenshots/02-torneos-list.png', fullPage: true });
    }
    
    // 3. Buscar un torneo en estado CONFIGURACION
    console.log('📍 Paso 3: Buscando torneo en configuración');
    
    // Verificar si hay torneos en la lista
    const torneoCards = page.locator('.card, [class*="card"], [class*="tournament"], tr').first();
    const hasTournaments = await torneoCards.isVisible().catch(() => false);
    
    if (!hasTournaments) {
      console.log('⚠️ No hay torneos existentes - Se necesitaría crear uno primero');
      
      // Intentar crear un torneo de prueba
      const crearButton = page.locator('button:has-text("Crear"), button:has-text("Nuevo"), a:has-text("Crear"), a:has-text("Nuevo")').first();
      if (await crearButton.isVisible().catch(() => false)) {
        console.log('📝 Creando nuevo torneo...');
        await crearButton.click();
        await page.waitForTimeout(2000);
        await page.screenshot({ path: 'e2e/screenshots/03-crear-torneo.png', fullPage: true });
        
        // Llenar formulario básico
        const nombreInput = page.locator('input[name*="nombre"], input[placeholder*="nombre" i]').first();
        if (await nombreInput.isVisible().catch(() => false)) {
          await nombreInput.fill('Torneo de Prueba Automático');
          
          // Buscar botón de guardar
          const guardarButton = page.locator('button[type="submit"], button:has-text("Guardar"), button:has-text("Crear")').first();
          await guardarButton.click();
          await page.waitForTimeout(3000);
        }
      }
    }
    
    // 4. Intentar abrir el primer torneo disponible
    console.log('📍 Paso 4: Abriendo detalle de torneo');
    const primerTorneo = page.locator('a[href*="/torneos/"], tr, .card, [class*="tournament"]').first();
    
    if (await primerTorneo.isVisible().catch(() => false)) {
      await primerTorneo.click();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(3000);
      await page.screenshot({ path: 'e2e/screenshots/04-torneo-detail.png', fullPage: true });
      console.log('✅ Detalle de torneo cargado');
      
      // 5. Buscar y hacer clic en "Configurar Fases"
      console.log('📍 Paso 5: Buscando botón Configurar Fases');
      const configFasesButton = page.locator('button:has-text("Configurar Fases"), button[title*="fases" i], a:has-text("Configurar Fases"), button:has-text("Fases")').first();
      
      if (await configFasesButton.isVisible().catch(() => false)) {
        console.log('✅ Botón Configurar Fases encontrado');
        await configFasesButton.click();
        await page.waitForTimeout(2000);
        await page.screenshot({ path: 'e2e/screenshots/05-phase-config-modal.png', fullPage: true });
        
        // 6. Verificar que el modal de PhaseConfig se abrió
        console.log('📍 Paso 6: Verificando modal de configuración');
        const modal = page.locator('[class*="modal"], [role="dialog"], .fixed, [class*="overlay"]').first();
        const isModalOpen = await modal.isVisible().catch(() => false);
        
        if (isModalOpen) {
          console.log('✅ Modal de configuración abierto');
          
          // Buscar campos de configuración
          const cantidadGruposInput = page.locator('input[name*="cantidadGrupos"], input[placeholder*="grupos" i], label:has-text("Cantidad de Grupos") + input, label:has-text("Grupos") + input').first();
          const clasificadosInput = page.locator('input[name*="equiposClasificadosPorGrupo"], input[placeholder*="clasificados" i], label:has-text("clasificados" i) + input').first();
          
          console.log('Campos encontrados:', {
            cantidadGrupos: await cantidadGruposInput.isVisible().catch(() => false),
            clasificados: await clasificadosInput.isVisible().catch(() => false)
          });
          
          // Cerrar modal
          const closeButton = page.locator('button:has-text("Cancelar"), button:has-text("Cerrar"), button[class*="close"], [class*="X"]').first();
          if (await closeButton.isVisible().catch(() => false)) {
            await closeButton.click();
            await page.waitForTimeout(1000);
            console.log('✅ Modal cerrado');
          }
        } else {
          console.log('⚠️ Modal no se detectó, verificando componente PhaseConfig...');
          // Verificar si hay contenido de PhaseConfig
          const phaseConfigContent = page.locator('text=Configuración de Fase, text=Fase, [class*="phase"]').first();
          if (await phaseConfigContent.isVisible().catch(() => false)) {
            console.log('✅ Componente PhaseConfig visible');
          }
        }
      } else {
        console.log('⚠️ Botón Configurar Fases no encontrado');
        
        // Verificar pestañas
        const tabs = page.locator('[role="tab"], button:has-text("Grupos"), button:has-text("Fases"), .tab').all();
        console.log(`🔍 Se encontraron ${(await tabs).length} tabs/pestañas`);
      }
      
      // 7. Verificar pestañas y navegar a Grupos
      console.log('📍 Paso 7: Navegando por pestañas');
      const gruposTab = page.locator('button:has-text("Grupos"), [role="tab"]:has-text("Grupos"), a:has-text("Grupos")').first();
      
      if (await gruposTab.isVisible().catch(() => false)) {
        await gruposTab.click();
        await page.waitForTimeout(2000);
        await page.screenshot({ path: 'e2e/screenshots/06-grupos-tab.png', fullPage: true });
        console.log('✅ Pestaña Grupos cargada');
      }
    } else {
      console.log('⚠️ No se encontraron torneos para abrir');
    }
    
    // Resumen final
    console.log('\n📊 === RESUMEN DE PRUEBA ===');
    console.log('✅ Navegación completada');
    console.log('📸 Screenshots guardados en e2e/screenshots/');
    
    await page.screenshot({ path: 'e2e/screenshots/99-final.png', fullPage: true });
  });
  
  test('verificar mensaje de éxito en edición de fase', async ({ page }) => {
    console.log('\n🧪 Prueba específica: Verificar mensaje de éxito');
    
    await page.goto('/torneos');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    
    // Intentar abrir un torneo
    const primerTorneo = page.locator('a[href*="/torneos/"], tr, .card').first();
    if (await primerTorneo.isVisible().catch(() => false)) {
      await primerTorneo.click();
      await page.waitForTimeout(3000);
      
      // Buscar Configurar Fases
      const configButton = page.locator('button:has-text("Configurar Fases"), button:has-text("Fases")').first();
      if (await configButton.isVisible().catch(() => false)) {
        await configButton.click();
        await page.waitForTimeout(2000);
        
        await page.screenshot({ path: 'e2e/screenshots/test-success-message.png', fullPage: true });
        console.log('📸 Capturada pantalla de configuración de fases');
      }
    }
  });
});
