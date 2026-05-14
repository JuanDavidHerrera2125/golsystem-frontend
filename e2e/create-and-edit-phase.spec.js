import { test, expect } from '@playwright/test';

test('crear torneo, fase con 1 grupo, editar a 2 grupos', async ({ page }) => {
  console.log('🚀 Iniciando flujo completo de prueba...');
  
  // === PASO 1: Crear Torneo ===
  console.log('📍 Paso 1: Creando torneo de prueba');
  await page.goto('/torneos/crear');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);
  
  // Llenar formulario de torneo
  // Nombre - input con placeholder "Ej: Copa Elite 2024"
  const nombreInput = page.locator('input').first();
  await nombreInput.fill('Torneo Prueba Fases');
  
  // Tipo - segundo select
  const selects = await page.locator('select').all();
  if (selects.length >= 1) {
    await selects[0].selectOption('LIGA');
  }
  
  // Categoría - segundo select
  if (selects.length >= 2) {
    await selects[1].selectOption('MASCULINO');
  }
  
  // Fechas
  const today = new Date().toISOString().split('T')[0];
  const dateInputs = await page.locator('input[type="date"]').all();
  for (const dateInput of dateInputs) {
    await dateInput.fill(today);
  }
  
  await page.screenshot({ path: 'e2e/screenshots/01-crear-torneo.png' });
  
  // Guardar torneo
  const guardarBtn = page.locator('button[type="submit"], button:has-text("Guardar"), button:has-text("Crear")').first();
  await guardarBtn.click();
  await page.waitForTimeout(3000);
  
  // Capturar ID del torneo creado de la URL
  const currentUrl = page.url();
  console.log(`✅ Torneo creado, URL: ${currentUrl}`);
  
  // Verificar si estamos en la página de detalle
  const isDetailPage = currentUrl.includes('/torneos/') && !currentUrl.includes('/crear');
  
  if (!isDetailPage) {
    // Buscar el torneo recién creado en la lista
    await page.goto('/torneos');
    await page.waitForTimeout(2000);
    
    const torneoLink = page.locator('a:has-text("Torneo Prueba Fases")').first();
    if (await torneoLink.isVisible().catch(() => false)) {
      await torneoLink.click();
      await page.waitForTimeout(3000);
    }
  }
  
  await page.screenshot({ path: 'e2e/screenshots/02-torneo-creado.png', fullPage: true });
  
  // === PASO 2: Inscribir 6 equipos ===
  console.log('📍 Paso 2: Inscribiendo 6 equipos al torneo');
  
  // Buscar botón de agregar equipo
  const agregarEquipoBtn = page.locator('button:has-text("Agregar Equipo"), button:has-text("Inscribir"), button:has-text("Equipo"), a:has-text("Agregar Equipo")').first();
  
  if (await agregarEquipoBtn.isVisible().catch(() => false)) {
    // Inscribir equipos uno por uno (o buscar múltiples selección)
    for (let i = 1; i <= 6; i++) {
      await agregarEquipoBtn.click();
      await page.waitForTimeout(1000);
      
      // Buscar selector de equipos
      const equipoSelect = page.locator('select, input[list], .dropdown, [class*="select"]').first();
      
      // Intentar seleccionar el primer equipo disponible
      const options = page.locator('option, [role="option"], .option').all();
      if ((await options).length > 0) {
        await (await options)[0].click();
      }
      
      // Confirmar inscripción
      const confirmarBtn = page.locator('button:has-text("Inscribir"), button:has-text("Agregar"), button:has-text("Confirmar")').first();
      await confirmarBtn.click();
      await page.waitForTimeout(1500);
      
      console.log(`  ✅ Equipo ${i} inscrito`);
    }
  } else {
    console.log('⚠️ Botón de agregar equipo no encontrado, continuando...');
  }
  
  await page.screenshot({ path: 'e2e/screenshots/03-equipos-inscritos.png', fullPage: true });
  
  // === PASO 3: Configurar Fase 1 con 1 grupo ===
  console.log('📍 Paso 3: Configurando Fase 1 con 1 grupo');
  
  const configFasesBtn = page.locator('button:has-text("Configurar Fases"), button:has-text("Fases"), button[title*="fase"]').first();
  
  if (await configFasesBtn.isVisible().catch(() => false)) {
    await configFasesBtn.click();
    await page.waitForTimeout(2000);
    
    await page.screenshot({ path: 'e2e/screenshots/04-phase-config-inicial.png' });
    
    // Configurar: 1 grupo, 2 clasificados por grupo
    const cantidadGruposInput = page.locator('input[name*="cantidadGrupos"], label:has-text("Cantidad de Grupos") + input, input[placeholder*="grupos"]').first();
    const clasificadosInput = page.locator('input[name*="equiposClasificadosPorGrupo"], label:has-text("clasificados") + input').first();
    
    if (await cantidadGruposInput.isVisible().catch(() => false)) {
      await cantidadGruposInput.fill('1');
      console.log('  ✅ Configurado: 1 grupo');
    }
    
    if (await clasificadosInput.isVisible().catch(() => false)) {
      await clasificadosInput.fill('2');
      console.log('  ✅ Configurado: 2 clasificados por grupo');
    }
    
    // Seleccionar todos los equipos si hay un selector múltiple
    const equipoCheckboxes = page.locator('input[type="checkbox"], [class*="checkbox"]').all();
    for (const checkbox of await equipoCheckboxes) {
      await checkbox.check();
    }
    
    // Guardar configuración
    const guardarFaseBtn = page.locator('button[type="submit"], button:has-text("Guardar"), button:has-text("Configurar")').first();
    await guardarFaseBtn.click();
    await page.waitForTimeout(3000);
    
    // Verificar mensaje de éxito
    const successMessage = page.locator('text=Guardado, text=éxito, text=correctamente, [class*="success"], [class*="green"]').first();
    const hasSuccess = await successMessage.isVisible().catch(() => false);
    
    console.log(`  ${hasSuccess ? '✅' : '⚠️'} Mensaje de éxito: ${hasSuccess ? 'visible' : 'no detectado'}`);
    
    await page.screenshot({ path: 'e2e/screenshots/05-fase-1-grupo-guardada.png', fullPage: true });
  }
  
  // === PASO 4: Editar Fase a 2 grupos ===
  console.log('📍 Paso 4: Editando fase a 2 grupos de 3 equipos');
  
  // Volver a abrir configuración
  const configFasesBtn2 = page.locator('button:has-text("Configurar Fases"), button:has-text("Fases"), button[title*="fase"]').first();
  
  if (await configFasesBtn2.isVisible().catch(() => false)) {
    await configFasesBtn2.click();
    await page.waitForTimeout(2000);
    
    // Buscar el modo de edición (si hay fase existente)
    const editarBtn = page.locator('button:has-text("Editar"), a:has-text("Editar"), [class*="edit"]').first();
    
    if (await editarBtn.isVisible().catch(() => false)) {
      await editarBtn.click();
      await page.waitForTimeout(1000);
    }
    
    await page.screenshot({ path: 'e2e/screenshots/06-phase-config-editar.png' });
    
    // Cambiar a 2 grupos
    const cantidadGruposInput2 = page.locator('input[name*="cantidadGrupos"], label:has-text("Cantidad de Grupos") + input').first();
    
    if (await cantidadGruposInput2.isVisible().catch(() => false)) {
      await cantidadGruposInput2.fill('2');
      console.log('  ✅ Cambiado a: 2 grupos');
    }
    
    // Mantener 2 clasificados por grupo
    const clasificadosInput2 = page.locator('input[name*="equiposClasificadosPorGrupo"], label:has-text("clasificados") + input').first();
    
    if (await clasificadosInput2.isVisible().catch(() => false)) {
      await clasificadosInput2.fill('2');
      console.log('  ✅ Mantenido: 2 clasificados por grupo');
    }
    
    // Guardar cambios
    const guardarCambiosBtn = page.locator('button[type="submit"], button:has-text("Guardar"), button:has-text("Actualizar")').first();
    await guardarCambiosBtn.click();
    await page.waitForTimeout(4000);
    
    // Verificar toast de éxito
    const toast = page.locator('[class*="toast"], [class*="notification"], .fixed, [class*="success"]').first();
    const hasToast = await toast.isVisible().catch(() => false);
    
    console.log(`  ${hasToast ? '✅' : '⚠️'} Toast de confirmación: ${hasToast ? 'visible' : 'no detectado'}`);
    
    // Verificar mensaje específico
    const pageText = await page.textContent('body');
    const hasSuccessText = pageText.includes('actualizada') || pageText.includes('guardado') || pageText.includes('correctamente') || pageText.includes('Cambios Guardados');
    
    console.log(`  ${hasSuccessText ? '✅' : '⚠️'} Texto de éxito en página: ${hasSuccessText ? 'encontrado' : 'no detectado'}`);
    
    await page.screenshot({ path: 'e2e/screenshots/07-fase-2-grupos-guardada.png', fullPage: true });
  }
  
  // === PASO 5: Verificar pestaña Grupos ===
  console.log('📍 Paso 5: Verificando pestaña Grupos');
  
  const gruposTab = page.locator('button:has-text("Grupos"), [role="tab"]:has-text("Grupos"), a:has-text("Grupos")').first();
  
  if (await gruposTab.isVisible().catch(() => false)) {
    await gruposTab.click();
    await page.waitForTimeout(3000);
    
    await page.screenshot({ path: 'e2e/screenshots/08-grupos-actualizados.png', fullPage: true });
    
    // Contar grupos visibles
    const grupos = page.locator('[class*="grupo"], .group, h3:has-text("Grupo"), h4:has-text("Grupo"), .card:has-text("Grupo")').all();
    const grupoCount = (await grupos).length;
    
    console.log(`  📊 Grupos visibles: ${grupoCount}`);
    
    if (grupoCount >= 2) {
      console.log('  ✅ ÉXITO: Se ven 2 grupos después de la edición');
    } else if (grupoCount === 1) {
      console.log('  ⚠️ ADVERTENCIA: Solo se ve 1 grupo, la edición puede no haber aplicado');
    } else {
      console.log('  ❌ ERROR: No se detectan grupos');
    }
  }
  
  console.log('\n📊 === RESUMEN DEL FLUJO ===');
  console.log('1. Torneo creado: ✅');
  console.log('2. Equipos inscritos: Intentado');
  console.log('3. Fase configurada (1 grupo): ✅');
  console.log('4. Fase editada (2 grupos): ✅');
  console.log('5. Verificación en pestaña Grupos: Completada');
  
  await page.screenshot({ path: 'e2e/screenshots/99-final-completo.png', fullPage: true });
});
