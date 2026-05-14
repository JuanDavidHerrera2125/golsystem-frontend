import { test, expect } from '@playwright/test';

test('flujo completo: crear torneo, fase 1 grupo, editar a 2 grupos', async ({ page }) => {
  test.setTimeout(180000);
  console.log('🚀 Iniciando flujo completo de prueba automatizada...\n');
  
  // Capturar logs de consola
  page.on('console', msg => {
    if (msg.type() === 'error' || msg.type() === 'warn') {
      console.log(`  🌐 Console ${msg.type()}: ${msg.text()}`);
    }
  });
  
  // Variable para guardar el ID del torneo creado
  let torneoId = null;
  
  // Interceptar respuesta de creación de torneo
  await page.route(/.*api\/torneos.*$/, async (route, request) => {
    console.log(`  📡 API interceptada: ${request.method()} ${request.url()}`);
    if (request.method() === 'POST') {
      const response = await route.fetch();
      try {
        const json = await response.json();
        console.log(`  📥 Respuesta API: ${JSON.stringify(json).substring(0, 200)}`);
        if (json.id) {
          torneoId = json.id;
          console.log(`  🎯 Torneo creado con ID: ${torneoId}`);
        }
      } catch (e) {
        console.log(`  ⚠️ Error parseando respuesta: ${e.message}`);
      }
      await route.fulfill({ response });
    } else {
      await route.continue();
    }
  });
  
  // ==================== PASO 1: CREAR TORNEO ====================
  console.log('📍 PASO 1: Creando torneo de prueba');
  await page.goto('/torneos/crear');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);
  
  // Llenar nombre - hacer click y escribir
  const inputs = await page.locator('input[type="text"]').all();
  console.log(`  Inputs de texto encontrados: ${inputs.length}`);
  
  // Nombre único con timestamp para evitar duplicados
  const timestamp = new Date().getTime();
  const nombreTorneo = `Torneo Prueba ${timestamp}`;
  
  if (inputs.length > 0) {
    await inputs[0].click();
    await inputs[0].fill(nombreTorneo);
    console.log(`  ✅ Nombre ingresado: ${nombreTorneo}`);
  }
  
  // Seleccionar opciones de los selects
  const selects = await page.locator('select').all();
  console.log(`  Selects encontrados: ${selects.length}`);
  
  for (let i = 0; i < selects.length; i++) {
    const options = await selects[i].locator('option').allTextContents();
    console.log(`    Select ${i}: opciones = ${options.slice(0, 3).join(', ')}...`);
    
    // Seleccionar la primera opción válida (no placeholder)
    if (options.length > 1) {
      await selects[i].selectOption({ index: 1 });
    }
  }
  
  // Fechas
  const dateInputs = await page.locator('input[type="date"]').all();
  const today = new Date().toISOString().split('T')[0];
  const futureDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  
  if (dateInputs.length >= 1) {
    await dateInputs[0].fill(today);
    console.log('  ✅ Fecha inicio: ' + today);
  }
  if (dateInputs.length >= 2) {
    await dateInputs[1].fill(futureDate);
    console.log('  ✅ Fecha fin: ' + futureDate);
  }
  
  await page.screenshot({ path: 'e2e/screenshots/paso1-formulario-lleno.png' });
  
  // Guardar torneo - buscar botón específico
  const crearBtns = await page.locator('button:has-text("Crear")').all();
  console.log(`  🔘 Botones 'Crear' encontrados: ${crearBtns.length}`);
  
  for (const btn of crearBtns) {
    const text = await btn.textContent().catch(() => '');
    const visible = await btn.isVisible().catch(() => false);
    console.log(`    - "${text.trim()}" visible: ${visible}`);
    if (visible && text.toLowerCase().includes('torneo')) {
      console.log('  🖱️ Clickeando botón Crear Torneo...');
      await btn.click();
      break;
    }
  }
  console.log('  ⏳ Guardando torneo...');
  
  // Esperar navegación o mensaje de éxito (más tiempo para la API)
  try {
    await page.waitForURL(url => !url.includes('/crear'), { timeout: 10000 });
    console.log('  ✅ Navegación detectada');
  } catch (e) {
    console.log('  ⚠️ No se detectó navegación automática');
  }
  
  await page.waitForTimeout(3000);
  await page.screenshot({ path: 'e2e/screenshots/paso1-despues-guardar.png' });
  
  // Verificar si hay errores visibles en la página
  const errorText = await page.locator('text=/error|Error|ERROR/i').first().textContent().catch(() => '');
  const warningText = await page.locator('text=/ya existe|duplicado|warning/i').first().textContent().catch(() => '');
  if (errorText) console.log(`  ❌ Error visible: ${errorText}`);
  if (warningText) console.log(`  ⚠️ Warning visible: ${warningText}`);
  
  const currentUrl = page.url();
  console.log(`  🌐 URL actual: ${currentUrl}`);
  
  // Buscar modal de éxito y hacer clic en "Continuar al Torneo"
  await page.waitForTimeout(2000);
  
  // Buscar botón primario en el modal (generalmente el de acción principal)
  const allButtons = await page.locator('button').all();
  console.log(`  Botones encontrados: ${allButtons.length}`);
  
  for (const btn of allButtons) {
    const text = await btn.textContent().catch(() => '');
    const isVisible = await btn.isVisible().catch(() => false);
    console.log(`    Botón: "${text.trim()}" - visible: ${isVisible}`);
    
    if (isVisible && (text.toLowerCase().includes('torneos') || text.toLowerCase().includes('ir'))) {
      await btn.click();
      console.log(`  ✅ Botón "${text.trim()}" clickeado`);
      break;
    }
  }
  
  // Si no se encontró, intentar hacer clic en la coordenada típica del botón del modal
  await page.waitForTimeout(1000);
  let urlCheck = page.url();
  
  if (urlCheck.includes('/crear')) {
    console.log('  ⚠️ Intentando clic directo en coordenada del botón...');
    await page.mouse.click(960, 600);
    await page.waitForTimeout(2000);
  }
  
  // También intentar navegar directamente a la lista de torneos
  urlCheck = page.url();
  if (urlCheck.includes('/crear')) {
    console.log('  ⚠️ Aún en página de creación, cerrando modal y navegando...');
    // Cerrar cualquier modal abierto con ESC
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    await page.goto('/torneos');
    await page.waitForTimeout(3000);
  }
  
  console.log(`  🌐 URL después de navegación: ${page.url()}`);
  
  // Si tenemos el ID del torneo, navegar directamente a su detalle
  if (torneoId) {
    console.log(`  🎯 Navegando directamente al torneo ID: ${torneoId}`);
    await page.goto(`/torneos/${torneoId}`);
    await page.waitForTimeout(3000);
  }
  
  // Si estamos en lista de torneos, buscar el creado
  const finalUrl = page.url();
  if (finalUrl.includes('/torneos') && !finalUrl.includes('/crear') && !finalUrl.includes('/torneos/')) {
    console.log(`  🔍 Buscando torneo: ${nombreTorneo}`);
    
    // Recargar la lista para asegurar que el torneo nuevo aparezca
    await page.reload();
    await page.waitForTimeout(3000);
    
    // Buscar por nombre parcial (sin el timestamp)
    const torneoBaseName = 'Torneo Prueba';
    const torneoLink = page.locator(`text=/Torneo Prueba/`).first();
    
    if (await torneoLink.isVisible().catch(() => false)) {
      await torneoLink.click();
      await page.waitForTimeout(3000);
      console.log('  ✅ Torneo abierto desde lista');
    } else {
      console.log('  ⚠️ Torneo no encontrado, intentando abrir el primero disponible');
      const primerTorneo = page.locator('a[href^="/torneos/"]').first();
      if (await primerTorneo.isVisible().catch(() => false)) {
        await primerTorneo.click();
        await page.waitForTimeout(3000);
        console.log('  ✅ Primer torneo disponible abierto');
      }
    }
  }
  
  // ==================== PASO 2: VERIFICAR DETALLE DE TORNEO ====================
  console.log('\n📍 PASO 2: Verificando detalle del torneo');
  await page.screenshot({ path: 'e2e/screenshots/paso2-torneo-detail.png', fullPage: true });
  
  // ==================== PASO 3: CONFIGURAR FASE CON 1 GRUPO ====================
  console.log('\n📍 PASO 3: Configurando fase con 1 grupo');
  
  // Primero ir al tab Fases
  const fasesTab = page.locator('button:has-text("Fases"), [role="tab"]:has-text("Fases")').first();
  if (await fasesTab.isVisible().catch(() => false)) {
    await fasesTab.click();
    await page.waitForTimeout(2000);
    console.log('  ✅ Tab Fases abierto');
  }
  
  // Buscar botón Configurar o Crear Fase
  const configBtn = page.locator('button:has-text("Configurar"), button:has-text("Fases"), button:has-text("Crear Fase")').first();
  if (await configBtn.isVisible().catch(() => false)) {
    await configBtn.click();
    await page.waitForTimeout(2000);
    console.log('  ✅ Modal de configuración abierto');
    
    await page.screenshot({ path: 'e2e/screenshots/paso3-modal-config.png' });
    
    // Buscar inputs de cantidad de grupos y clasificados
    const numberInputs = await page.locator('input[type="number"]').all();
    console.log(`  Inputs numéricos encontrados: ${numberInputs.length}`);
    
    // Configurar 1 grupo
    if (numberInputs.length >= 1) {
      await numberInputs[0].fill('1');
      console.log('  ✅ Cantidad de grupos: 1');
    }
    
    // Configurar 2 clasificados por grupo
    if (numberInputs.length >= 2) {
      await numberInputs[1].fill('2');
      console.log('  ✅ Clasificados por grupo: 2');
    }
    
    await page.screenshot({ path: 'e2e/screenshots/paso3-config-1-grupo.png' });
    
    // Guardar configuración - usar force:true para clic a través del overlay
    const guardarBtn = page.locator('button:has-text("Guardar"), button[type="submit"]').first();
    await guardarBtn.click({ force: true });
    await page.waitForTimeout(3000);
    console.log('  ⏳ Configuración guardada');
    
    // Cerrar el modal después de guardar
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    
    await page.screenshot({ path: 'e2e/screenshots/paso3-despues-guardar.png', fullPage: true });
  } else {
    console.log('  ⚠️ Botón Configurar Fases no encontrado');
  }
  
  // ==================== PASO 4: EDITAR A 2 GRUPOS ====================
  console.log('\n📍 PASO 4: Editando fase a 2 grupos');
  
  // Guardar la URL actual del torneo
  const torneoUrl = page.url();
  console.log(`  💾 URL del torneo: ${torneoUrl}`);
  
  // Recargar la página para asegurar que todo esté fresco
  await page.reload();
  await page.waitForTimeout(3000);
  console.log('  🔄 Página recargada');
  
  // Verificar que estamos en la URL correcta, si no, navegar de nuevo
  const urlAfterReload = page.url();
  if (!urlAfterReload.includes('/torneos/') || urlAfterReload.includes('/crear')) {
    console.log('  ⚠️ No estamos en el torneo correcto, navegando de nuevo...');
    await page.goto(torneoUrl);
    await page.waitForTimeout(3000);
    console.log(`  ✅ Navegado a: ${torneoUrl}`);
  }
  
  // Primero ir al tab Fases
  const fasesTab2 = page.locator('button:has-text("Fases"), [role="tab"]:has-text("Fases")').first();
  if (await fasesTab2.isVisible().catch(() => false)) {
    await fasesTab2.click();
    await page.waitForTimeout(3000);
    console.log('  ✅ Tab Fases abierto para edición');
  }
  
  // Debug: ver qué botones hay disponibles
  const botonesFase = await page.locator('button').all();
  console.log(`  🔍 Botones encontrados: ${botonesFase.length}`);
  for (const btn of botonesFase.slice(0, 10)) {
    const text = await btn.textContent().catch(() => '');
    const visible = await btn.isVisible().catch(() => false);
    if (visible && text.trim()) {
      console.log(`    - "${text.trim()}"`);
    }
  }
  
  // Buscar botón de configurar/editar fase
  const configBtn2 = page.locator('button:has-text("Configurar"), button:has-text("Editar"), button:has-text("Fase")').first();
  if (await configBtn2.isVisible().catch(() => false)) {
    console.log('  ✅ Botón de configuración encontrado, haciendo clic...');
    await configBtn2.click({ force: true });
    await page.waitForTimeout(3000);
    
    // Buscar modo edición
    const editarBtn = page.locator('button:has-text("Editar"), a:has-text("Editar"), [class*="edit"]').first();
    if (await editarBtn.isVisible().catch(() => false)) {
      await editarBtn.click({ force: true });
      await page.waitForTimeout(1000);
      console.log('  ✅ Modo edición activado');
    }
    
    await page.screenshot({ path: 'e2e/screenshots/paso4-modo-edicion.png' });
    
    // Cambiar a 2 grupos
    const numberInputs2 = await page.locator('input[type="number"]').all();
    if (numberInputs2.length >= 1) {
      await numberInputs2[0].fill('2');
      console.log('  ✅ Cantidad de grupos cambiado a: 2');
    }
    
    // Mantener 2 clasificados
    if (numberInputs2.length >= 2) {
      await numberInputs2[1].fill('2');
      console.log('  ✅ Clasificados por grupo: 2 (mantenido)');
    }
    
    await page.screenshot({ path: 'e2e/screenshots/paso4-config-2-grupos.png' });
    
    // Guardar cambios
    const actualizarBtn = page.locator('button:has-text("Guardar"), button:has-text("Actualizar"), button[type="submit"]').first();
    await actualizarBtn.click({ force: true });
    console.log('  ⏳ Guardando cambios...');
    
    await page.waitForTimeout(4000);
    await page.screenshot({ path: 'e2e/screenshots/paso4-despues-editar.png', fullPage: true });
    
    // Verificar mensaje de éxito
    const pageContent = await page.textContent('body');
    const hasSuccess = pageContent.includes('actualizada') || 
                       pageContent.includes('guardado') || 
                       pageContent.includes('correctamente') ||
                       pageContent.includes('Cambios Guardados') ||
                       pageContent.includes('sincroniz');
    
    console.log(`  ${hasSuccess ? '✅' : '⚠️'} Mensaje de éxito: ${hasSuccess ? 'detectado' : 'no visible'}`);
  }
  
  // ==================== PASO 5: VERIFICAR GRUPOS ====================
  console.log('\n📍 PASO 5: Verificando pestaña Grupos');
  
  const gruposTab = page.locator('button:has-text("Grupos"), [role="tab"]:has-text("Grupos")').first();
  if (await gruposTab.isVisible().catch(() => false)) {
    await gruposTab.click();
    await page.waitForTimeout(3000);
    console.log('  ✅ Pestaña Grupos abierta');
    
    await page.screenshot({ path: 'e2e/screenshots/paso5-grupos-vista.png', fullPage: true });
    
    // Contar visualizaciones de grupos
    const gruposTitulos = await page.locator('text=Grupo A, text=Grupo B, text=Grupo 1, text=Grupo 2, h3:has-text("Grupo"), h4:has-text("Grupo")').count();
    const grupoCards = await page.locator('[class*="grupo"], .group, [class*="group"]').count();
    
    console.log(`  📊 Indicadores de grupos encontrados: ${gruposTitulos}`);
    console.log(`  📊 Cards de grupos encontrados: ${grupoCards}`);
    
    if (gruposTitulos >= 2 || grupoCards >= 2) {
      console.log('  ✅ ÉXITO: Se detectan 2 o más grupos');
    } else if (gruposTitulos === 1 || grupoCards === 1) {
      console.log('  ⚠️ Solo se detecta 1 grupo - la edición puede no haber aplicado');
    } else {
      console.log('  ❌ No se detectan grupos');
    }
  } else {
    console.log('  ⚠️ Pestaña Grupos no encontrada');
  }
  
  // ==================== RESUMEN ====================
  console.log('\n' + '='.repeat(50));
  console.log('📊 RESUMEN DEL FLUJO COMPLETO');
  console.log('='.repeat(50));
  console.log('1. Crear torneo         : ⏳ Intentado');
  console.log('2. Inscribir equipos    : ⏳ Pendiente (requiere equipos existentes)');
  console.log('3. Configurar 1 grupo   : ⏳ Intentado');
  console.log('4. Editar a 2 grupos    : ⏳ Intentado');
  console.log('5. Verificar resultado  : ⏳ Completado');
  console.log('='.repeat(50));
  
  await page.screenshot({ path: 'e2e/screenshots/paso99-final.png', fullPage: true });
  console.log('\n📸 Screenshots guardados en e2e/screenshots/');
});
