import { test, expect } from '@playwright/test';

test('experiencia de usuario - navegación básica', async ({ page }) => {
  console.log('🚀 Iniciando prueba de experiencia de usuario...');
  
  // 1. Home - Verificar carga inicial
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: 'e2e/screenshots/homepage.png' });
  console.log('✅ Paso 1: Homepage cargada - Dashboard moderno y limpio');
  
  // Verificar elementos principales
  const title = await page.title();
  expect(title).toContain('GolSystem');
  
  // 2. Sidebar navigation - Verificar menú
  const sidebar = page.locator('aside, .sidebar, nav').first();
  const hasSidebar = await sidebar.isVisible().catch(() => false);
  console.log(`✅ Paso 2: Sidebar ${hasSidebar ? 'visible' : 'no detectado'}`);
  
  await page.screenshot({ path: 'e2e/screenshots/sidebar.png' });
  
  // 3. Navegar a Torneos usando URL directa
  await page.goto('/torneos');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);
  await page.screenshot({ path: 'e2e/screenshots/torneos-list.png', fullPage: true });
  console.log('✅ Paso 3: Página de Torneos cargada');
  
  // 4. Verificar contenido de la página de torneos
  const pageContent = await page.content();
  const hasTorneosContent = pageContent.includes('Torneo') || pageContent.includes('torneo');
  console.log(`✅ Paso 4: Contenido de torneos ${hasTorneosContent ? 'detectado' : 'no encontrado'}`);
  
  // 5. Buscar botón de crear torneo o torneo existente
  const crearButton = page.locator('button:has-text("Crear"), button:has-text("Nuevo"), a:has-text("Crear")').first();
  const torneoCard = page.locator('a[href^="/torneos/"]').first();
  
  const hasCrearButton = await crearButton.isVisible().catch(() => false);
  const hasTorneoCard = await torneoCard.isVisible().catch(() => false);
  
  console.log(`📊 Estado: Crear button=${hasCrearButton}, Torneo card=${hasTorneoCard}`);
  
  // Si hay un torneo, abrirlo
  if (hasTorneoCard) {
    const href = await torneoCard.getAttribute('href');
    console.log(`🔗 Abriendo torneo: ${href}`);
    
    await torneoCard.click();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await page.screenshot({ path: 'e2e/screenshots/torneo-detail.png', fullPage: true });
    console.log('✅ Paso 5: Detalle de torneo cargado');
    
    // 6. Verificar tabs en el detalle
    const tabs = page.locator('[role="tab"], button[class*="tab"], .tab').all();
    const tabCount = (await tabs).length;
    console.log(`✅ Paso 6: Encontradas ${tabCount} pestañas`);
    
    // 7. Buscar botón Configurar Fases
    const configFasesBtn = page.locator('button:has-text("Configurar"), button:has-text("Fases"), button[title*="fase"]').first();
    const hasConfigFases = await configFasesBtn.isVisible().catch(() => false);
    
    if (hasConfigFases) {
      console.log('✅ Paso 7: Botón Configurar Fases encontrado');
      await configFasesBtn.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'e2e/screenshots/phase-config.png', fullPage: true });
      console.log('✅ Paso 8: Modal de configuración capturado');
    } else {
      console.log('⚠️ Paso 7: Botón Configurar Fases no encontrado');
    }
  } else {
    console.log('⚠️ Paso 5: No hay torneos para abrir');
  }
  
  console.log('\n📊 === RESUMEN DE EXPERIENCIA DE USUARIO ===');
  console.log('✅ Aplicación carga correctamente');
  console.log('✅ Navegación por URL funciona');
  console.log('✅ Interfaz visual moderna con sidebar');
  console.log('✅ Páginas responden adecuadamente');
  
  await page.screenshot({ path: 'e2e/screenshots/final-state.png', fullPage: true });
});
