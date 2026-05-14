# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: flujo-completo-fase.spec.js >> flujo completo: crear torneo, fase 1 grupo, editar a 2 grupos
- Location: e2e\flujo-completo-fase.spec.js:3:1

# Error details

```
Test timeout of 180000ms exceeded.
```

```
Error: page.waitForTimeout: Target page, context or browser has been closed
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - complementary [ref=e4]:
    - generic [ref=e5]:
      - generic [ref=e7]:
        - img [ref=e9]
        - heading "GolSystem V2" [level=1] [ref=e15]
      - navigation [ref=e16]:
        - list [ref=e17]:
          - listitem [ref=e18]:
            - link "Dashboard" [ref=e19] [cursor=pointer]:
              - /url: /dashboard
              - img [ref=e20]
              - generic [ref=e23]: Dashboard
          - listitem [ref=e24]:
            - link "Torneos" [ref=e25] [cursor=pointer]:
              - /url: /torneos
              - img [ref=e26]
              - generic [ref=e32]: Torneos
          - listitem [ref=e33]:
            - link "Equipos" [ref=e34] [cursor=pointer]:
              - /url: /equipos
              - img [ref=e35]
              - generic [ref=e40]: Equipos
          - listitem [ref=e41]:
            - link "Jugadores" [ref=e42] [cursor=pointer]:
              - /url: /jugadores
              - img [ref=e43]
              - generic [ref=e46]: Jugadores
          - listitem [ref=e47]:
            - link "Partidos" [ref=e48] [cursor=pointer]:
              - /url: /partidos
              - img [ref=e49]
              - generic [ref=e51]: Partidos
          - listitem [ref=e52]:
            - link "Históricos" [ref=e53] [cursor=pointer]:
              - /url: /historicos
              - img [ref=e54]
              - generic [ref=e58]: Históricos
          - listitem [ref=e59]:
            - link "Administración" [ref=e60] [cursor=pointer]:
              - /url: /admin
              - img [ref=e61]
              - generic [ref=e64]: Administración
      - generic [ref=e66]:
        - paragraph [ref=e67]: © 2024 GolSystem
        - paragraph [ref=e68]: Sistema Deportivo Premium
  - generic [ref=e69]:
    - banner [ref=e70]:
      - generic [ref=e71]:
        - generic [ref=e73]:
          - generic [ref=e74]: Inicio
          - generic [ref=e75]: /
          - generic [ref=e76]: Detalle de Torneo
        - generic [ref=e78]:
          - img [ref=e79]
          - textbox "Buscar torneos, equipos, jugadores..." [ref=e82]: Torneo Prueba 1776514287620
        - generic [ref=e83]:
          - button [ref=e84] [cursor=pointer]:
            - img [ref=e85]
          - link [ref=e89] [cursor=pointer]:
            - /url: /admin
            - button [ref=e90]:
              - img [ref=e91]
          - generic [ref=e94] [cursor=pointer]:
            - img [ref=e96]
            - generic [ref=e99]:
              - paragraph [ref=e100]: Admin
              - paragraph [ref=e101]: Administrador
    - main [ref=e102]:
      - generic [ref=e104]:
        - generic [ref=e105]:
          - button "Volver" [ref=e106] [cursor=pointer]:
            - img [ref=e107]
            - generic [ref=e109]: Volver
          - generic [ref=e110]:
            - heading "Crear Nuevo Torneo" [level=1] [ref=e111]
            - paragraph [ref=e112]: Configura un nuevo torneo en el sistema
        - generic [ref=e115]:
          - img [ref=e116]
          - paragraph [ref=e118]: Por favor, completa correctamente todos los campos obligatorios resaltados en rojo.
        - generic [ref=e121]:
          - generic [ref=e122]:
            - generic [ref=e123]:
              - generic [ref=e124]:
                - heading "Información Principal" [level=3] [ref=e125]
                - paragraph [ref=e126]: Datos básicos del torneo
              - generic [ref=e127]:
                - generic [ref=e128]:
                  - text: Nombre del Torneo
                  - generic [ref=e129]:
                    - img [ref=e130]
                    - 'textbox "Ej: Copa Elite 2024" [ref=e136]'
                  - paragraph [ref=e137]: El nombre es obligatorio
                - generic [ref=e138]:
                  - text: Tipo de Torneo
                  - generic [ref=e139]:
                    - combobox [ref=e140] [cursor=pointer]:
                      - option "Seleccionar..." [disabled]
                      - option "Liga" [selected]
                      - option "Eliminación Directa"
                      - option "Grupos y Eliminación"
                    - generic:
                      - img
                - generic [ref=e141]:
                  - text: Categoría
                  - generic [ref=e142]:
                    - combobox [ref=e143] [cursor=pointer]:
                      - option "Seleccionar..." [disabled]
                      - option "Femenino" [selected]
                      - option "Masculino"
                      - option "Mixto"
                    - generic:
                      - img
                - generic [ref=e144]:
                  - generic [ref=e145]:
                    - generic [ref=e146]:
                      - paragraph [ref=e147]: Fase Actual
                      - heading "FASE DE GRUPOS" [level=3] [ref=e148]
                    - button "Configurar Mundo" [ref=e149] [cursor=pointer]:
                      - img [ref=e150]
                      - generic [ref=e154]: Configurar Mundo
                  - paragraph [ref=e155]: "* Configura grupos, clasificados y formato de encuentros para esta etapa."
                - generic [ref=e156]:
                  - text: Fecha de Inicio
                  - generic [ref=e157]:
                    - img [ref=e158]
                    - textbox [ref=e160]: 2026-04-18
                - generic [ref=e161]:
                  - text: Fecha de Fin
                  - generic [ref=e162]:
                    - img [ref=e163]
                    - textbox [ref=e165]: 2026-05-18
                - generic [ref=e166]:
                  - text: Descripción (Opcional)
                  - textbox "Describe el torneo..." [ref=e167]
                - generic [ref=e168]:
                  - text: URL del Logo (Opcional)
                  - generic [ref=e169]:
                    - img [ref=e170]
                    - textbox "https://ejemplo.com/logo.png" [ref=e174]
            - generic [ref=e175]:
              - generic [ref=e176]:
                - heading "Reglas del Torneo" [level=3] [ref=e177]
                - paragraph [ref=e178]: Configura las reglas y límites del torneo
              - generic [ref=e179]:
                - generic [ref=e180]:
                  - generic [ref=e181]:
                    - text: Puntos por Victoria
                    - generic [ref=e182]:
                      - img [ref=e183]
                      - spinbutton [ref=e187]: "3"
                  - generic [ref=e188]:
                    - text: Puntos por Empate
                    - generic [ref=e189]:
                      - img [ref=e190]
                      - spinbutton [ref=e194]: "1"
                  - generic [ref=e195]:
                    - text: Puntos por Derrota
                    - generic [ref=e196]:
                      - img [ref=e197]
                      - spinbutton [ref=e201]: "0"
                - generic [ref=e202]:
                  - generic [ref=e203]:
                    - text: Jugadores por Equipo (Mínimo)
                    - generic [ref=e204]:
                      - img [ref=e205]
                      - spinbutton [ref=e210]: "5"
                  - generic [ref=e211]:
                    - text: Jugadores por Equipo (Máximo)
                    - generic [ref=e212]:
                      - img [ref=e213]
                      - spinbutton [ref=e218]: "10"
          - generic [ref=e219]:
            - generic [ref=e220]:
              - heading "Vista Previa" [level=3] [ref=e222]
              - generic [ref=e224]:
                - generic [ref=e225]:
                  - paragraph [ref=e226]: Nombre
                  - paragraph [ref=e227]: Sin nombre
                - generic [ref=e228]:
                  - paragraph [ref=e229]: Categoría
                  - paragraph [ref=e230]: Femenino
                - generic [ref=e231]:
                  - paragraph [ref=e232]: Tipo
                  - paragraph [ref=e233]: Liga
                - generic [ref=e234]:
                  - paragraph [ref=e235]: Fase Configurada
                  - paragraph [ref=e236]: Fase de Grupos (1 grupos)
                  - paragraph [ref=e237]: 2 clasificados por grupo • Solo Ida
                - generic [ref=e238]:
                  - paragraph [ref=e239]: Fechas
                  - paragraph [ref=e240]: 2026-04-18 - 2026-05-18
                - generic [ref=e241]:
                  - paragraph [ref=e242]: Jugadores por equipo
                  - paragraph [ref=e243]: 5 - 10
            - generic [ref=e244]:
              - button "Crear Torneo" [active] [ref=e245] [cursor=pointer]:
                - img [ref=e246]
                - generic [ref=e250]: Crear Torneo
              - button "Cancelar" [ref=e251] [cursor=pointer]:
                - generic [ref=e252]: Cancelar
```

# Test source

```ts
  25  |         if (json.id) {
  26  |           torneoId = json.id;
  27  |           console.log(`  🎯 Torneo creado con ID: ${torneoId}`);
  28  |         }
  29  |       } catch (e) {
  30  |         console.log(`  ⚠️ Error parseando respuesta: ${e.message}`);
  31  |       }
  32  |       await route.fulfill({ response });
  33  |     } else {
  34  |       await route.continue();
  35  |     }
  36  |   });
  37  |   
  38  |   // ==================== PASO 1: CREAR TORNEO ====================
  39  |   console.log('📍 PASO 1: Creando torneo de prueba');
  40  |   await page.goto('/torneos/crear');
  41  |   await page.waitForLoadState('networkidle');
  42  |   await page.waitForTimeout(2000);
  43  |   
  44  |   // Llenar nombre - hacer click y escribir
  45  |   const inputs = await page.locator('input[type="text"]').all();
  46  |   console.log(`  Inputs de texto encontrados: ${inputs.length}`);
  47  |   
  48  |   // Nombre único con timestamp para evitar duplicados
  49  |   const timestamp = new Date().getTime();
  50  |   const nombreTorneo = `Torneo Prueba ${timestamp}`;
  51  |   
  52  |   if (inputs.length > 0) {
  53  |     await inputs[0].click();
  54  |     await inputs[0].fill(nombreTorneo);
  55  |     console.log(`  ✅ Nombre ingresado: ${nombreTorneo}`);
  56  |   }
  57  |   
  58  |   // Seleccionar opciones de los selects
  59  |   const selects = await page.locator('select').all();
  60  |   console.log(`  Selects encontrados: ${selects.length}`);
  61  |   
  62  |   for (let i = 0; i < selects.length; i++) {
  63  |     const options = await selects[i].locator('option').allTextContents();
  64  |     console.log(`    Select ${i}: opciones = ${options.slice(0, 3).join(', ')}...`);
  65  |     
  66  |     // Seleccionar la primera opción válida (no placeholder)
  67  |     if (options.length > 1) {
  68  |       await selects[i].selectOption({ index: 1 });
  69  |     }
  70  |   }
  71  |   
  72  |   // Fechas
  73  |   const dateInputs = await page.locator('input[type="date"]').all();
  74  |   const today = new Date().toISOString().split('T')[0];
  75  |   const futureDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  76  |   
  77  |   if (dateInputs.length >= 1) {
  78  |     await dateInputs[0].fill(today);
  79  |     console.log('  ✅ Fecha inicio: ' + today);
  80  |   }
  81  |   if (dateInputs.length >= 2) {
  82  |     await dateInputs[1].fill(futureDate);
  83  |     console.log('  ✅ Fecha fin: ' + futureDate);
  84  |   }
  85  |   
  86  |   await page.screenshot({ path: 'e2e/screenshots/paso1-formulario-lleno.png' });
  87  |   
  88  |   // Guardar torneo - buscar botón específico
  89  |   const crearBtns = await page.locator('button:has-text("Crear")').all();
  90  |   console.log(`  🔘 Botones 'Crear' encontrados: ${crearBtns.length}`);
  91  |   
  92  |   for (const btn of crearBtns) {
  93  |     const text = await btn.textContent().catch(() => '');
  94  |     const visible = await btn.isVisible().catch(() => false);
  95  |     console.log(`    - "${text.trim()}" visible: ${visible}`);
  96  |     if (visible && text.toLowerCase().includes('torneo')) {
  97  |       console.log('  🖱️ Clickeando botón Crear Torneo...');
  98  |       await btn.click();
  99  |       break;
  100 |     }
  101 |   }
  102 |   console.log('  ⏳ Guardando torneo...');
  103 |   
  104 |   // Esperar navegación o mensaje de éxito (más tiempo para la API)
  105 |   try {
  106 |     await page.waitForURL(url => !url.includes('/crear'), { timeout: 10000 });
  107 |     console.log('  ✅ Navegación detectada');
  108 |   } catch (e) {
  109 |     console.log('  ⚠️ No se detectó navegación automática');
  110 |   }
  111 |   
  112 |   await page.waitForTimeout(3000);
  113 |   await page.screenshot({ path: 'e2e/screenshots/paso1-despues-guardar.png' });
  114 |   
  115 |   // Verificar si hay errores visibles en la página
  116 |   const errorText = await page.locator('text=/error|Error|ERROR/i').first().textContent().catch(() => '');
  117 |   const warningText = await page.locator('text=/ya existe|duplicado|warning/i').first().textContent().catch(() => '');
  118 |   if (errorText) console.log(`  ❌ Error visible: ${errorText}`);
  119 |   if (warningText) console.log(`  ⚠️ Warning visible: ${warningText}`);
  120 |   
  121 |   const currentUrl = page.url();
  122 |   console.log(`  🌐 URL actual: ${currentUrl}`);
  123 |   
  124 |   // Buscar modal de éxito y hacer clic en "Continuar al Torneo"
> 125 |   await page.waitForTimeout(2000);
      |              ^ Error: page.waitForTimeout: Target page, context or browser has been closed
  126 |   
  127 |   // Buscar botón primario en el modal (generalmente el de acción principal)
  128 |   const allButtons = await page.locator('button').all();
  129 |   console.log(`  Botones encontrados: ${allButtons.length}`);
  130 |   
  131 |   for (const btn of allButtons) {
  132 |     const text = await btn.textContent().catch(() => '');
  133 |     const isVisible = await btn.isVisible().catch(() => false);
  134 |     console.log(`    Botón: "${text.trim()}" - visible: ${isVisible}`);
  135 |     
  136 |     if (isVisible && (text.toLowerCase().includes('torneos') || text.toLowerCase().includes('ir'))) {
  137 |       await btn.click();
  138 |       console.log(`  ✅ Botón "${text.trim()}" clickeado`);
  139 |       break;
  140 |     }
  141 |   }
  142 |   
  143 |   // Si no se encontró, intentar hacer clic en la coordenada típica del botón del modal
  144 |   await page.waitForTimeout(1000);
  145 |   let urlCheck = page.url();
  146 |   
  147 |   if (urlCheck.includes('/crear')) {
  148 |     console.log('  ⚠️ Intentando clic directo en coordenada del botón...');
  149 |     await page.mouse.click(960, 600);
  150 |     await page.waitForTimeout(2000);
  151 |   }
  152 |   
  153 |   // También intentar navegar directamente a la lista de torneos
  154 |   urlCheck = page.url();
  155 |   if (urlCheck.includes('/crear')) {
  156 |     console.log('  ⚠️ Aún en página de creación, cerrando modal y navegando...');
  157 |     // Cerrar cualquier modal abierto con ESC
  158 |     await page.keyboard.press('Escape');
  159 |     await page.waitForTimeout(1000);
  160 |     await page.goto('/torneos');
  161 |     await page.waitForTimeout(3000);
  162 |   }
  163 |   
  164 |   console.log(`  🌐 URL después de navegación: ${page.url()}`);
  165 |   
  166 |   // Si tenemos el ID del torneo, navegar directamente a su detalle
  167 |   if (torneoId) {
  168 |     console.log(`  🎯 Navegando directamente al torneo ID: ${torneoId}`);
  169 |     await page.goto(`/torneos/${torneoId}`);
  170 |     await page.waitForTimeout(3000);
  171 |   }
  172 |   
  173 |   // Si estamos en lista de torneos, buscar el creado
  174 |   const finalUrl = page.url();
  175 |   if (finalUrl.includes('/torneos') && !finalUrl.includes('/crear') && !finalUrl.includes('/torneos/')) {
  176 |     console.log(`  🔍 Buscando torneo: ${nombreTorneo}`);
  177 |     
  178 |     // Recargar la lista para asegurar que el torneo nuevo aparezca
  179 |     await page.reload();
  180 |     await page.waitForTimeout(3000);
  181 |     
  182 |     // Buscar por nombre parcial (sin el timestamp)
  183 |     const torneoBaseName = 'Torneo Prueba';
  184 |     const torneoLink = page.locator(`text=/Torneo Prueba/`).first();
  185 |     
  186 |     if (await torneoLink.isVisible().catch(() => false)) {
  187 |       await torneoLink.click();
  188 |       await page.waitForTimeout(3000);
  189 |       console.log('  ✅ Torneo abierto desde lista');
  190 |     } else {
  191 |       console.log('  ⚠️ Torneo no encontrado, intentando abrir el primero disponible');
  192 |       const primerTorneo = page.locator('a[href^="/torneos/"]').first();
  193 |       if (await primerTorneo.isVisible().catch(() => false)) {
  194 |         await primerTorneo.click();
  195 |         await page.waitForTimeout(3000);
  196 |         console.log('  ✅ Primer torneo disponible abierto');
  197 |       }
  198 |     }
  199 |   }
  200 |   
  201 |   // ==================== PASO 2: VERIFICAR DETALLE DE TORNEO ====================
  202 |   console.log('\n📍 PASO 2: Verificando detalle del torneo');
  203 |   await page.screenshot({ path: 'e2e/screenshots/paso2-torneo-detail.png', fullPage: true });
  204 |   
  205 |   // ==================== PASO 3: CONFIGURAR FASE CON 1 GRUPO ====================
  206 |   console.log('\n📍 PASO 3: Configurando fase con 1 grupo');
  207 |   
  208 |   // Primero ir al tab Fases
  209 |   const fasesTab = page.locator('button:has-text("Fases"), [role="tab"]:has-text("Fases")').first();
  210 |   if (await fasesTab.isVisible().catch(() => false)) {
  211 |     await fasesTab.click();
  212 |     await page.waitForTimeout(2000);
  213 |     console.log('  ✅ Tab Fases abierto');
  214 |   }
  215 |   
  216 |   // Buscar botón Configurar o Crear Fase
  217 |   const configBtn = page.locator('button:has-text("Configurar"), button:has-text("Fases"), button:has-text("Crear Fase")').first();
  218 |   if (await configBtn.isVisible().catch(() => false)) {
  219 |     await configBtn.click();
  220 |     await page.waitForTimeout(2000);
  221 |     console.log('  ✅ Modal de configuración abierto');
  222 |     
  223 |     await page.screenshot({ path: 'e2e/screenshots/paso3-modal-config.png' });
  224 |     
  225 |     // Buscar inputs de cantidad de grupos y clasificados
```