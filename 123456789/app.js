/**
 * AI-Powered End-to-End Testing Agent - Dashboard Controller
 * Handles interactive simulations, layouts slider, logs streamer, and metrics animations.
 */

document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================
  // TAB NAVIGATION SYSTEM
  // ==========================================
  const navItems = document.querySelectorAll('.nav-menu .nav-item');
  const tabViews = document.querySelectorAll('.tab-view');

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const targetTab = item.getAttribute('data-tab');
      
      // Deactivate all nav items & tab views
      navItems.forEach(nav => nav.classList.remove('active'));
      tabViews.forEach(view => view.classList.remove('active'));
      
      // Activate selected
      item.classList.add('active');
      const targetView = document.getElementById(`tab-${targetTab}`);
      if (targetView) {
        targetView.classList.add('active');
        
        // Trigger page-specific animations
        if (targetTab === 'metrics') {
          triggerChartAnimations();
        } else if (targetTab === 'readiness') {
          triggerReadinessAnimation();
        }
      }
    });
  });

  // ==========================================
  // INTERACTIVE VISUAL REGRESSION SLIDER
  // ==========================================
  const sandbox = document.getElementById('slider-sandbox');
  const handle = document.getElementById('slider-handle');
  const candidateViewport = document.getElementById('viewport-candidate');

  if (sandbox && handle && candidateViewport) {
    let isDragging = false;

    const setSliderPosition = (clientX) => {
      const rect = sandbox.getBoundingClientRect();
      let offsetX = clientX - rect.left;
      
      // Clamp within boundaries
      if (offsetX < 0) offsetX = 0;
      if (offsetX > rect.width) offsetX = rect.width;
      
      const percentage = (offsetX / rect.width) * 100;
      
      // Update DOM
      handle.style.left = `${percentage}%`;
      candidateViewport.style.width = `${100 - percentage}%`;
      candidateViewport.style.left = `${percentage}%`;
      
      // We must offset the mockup inside candidate to keep it aligned relative to container
      const mockupElement = candidateViewport.querySelector('.site-mockup');
      if (mockupElement) {
        // As left slider moves, the mockup inside candidate must offset back to stay centered
        mockupElement.style.left = `${rect.width / 2 - offsetX}px`;
        mockupElement.style.transform = 'translateX(-50%)';
      }
    };

    // Initialize layout position centered
    setTimeout(() => {
      const rect = sandbox.getBoundingClientRect();
      setSliderPosition(rect.left + rect.width / 2);
    }, 200);

    const onMouseDown = () => { isDragging = true; };
    const onMouseUp = () => { isDragging = false; };
    const onMouseMove = (e) => {
      if (!isDragging) return;
      setSliderPosition(e.clientX);
    };

    handle.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);

    // Touch support for mobile layouts
    handle.addEventListener('touchstart', () => { isDragging = true; });
    window.addEventListener('touchend', onMouseUp);
    window.addEventListener('touchmove', (e) => {
      if (!isDragging) return;
      if (e.touches.length > 0) {
        setSliderPosition(e.touches[0].clientX);
      }
    });
  }

  // ==========================================
  // AI CODE GENERATOR TYPING SIMULATOR
  // ==========================================
  const journeySelectors = document.querySelectorAll('.journey-selector');
  const editorView = document.getElementById('generator-editor-view');
  const editorFilename = document.getElementById('generator-filename');
  const generatorBadge = document.getElementById('generator-badge');
  const thinkingBox = document.getElementById('generator-thinking-box');
  const thinkingMsg = document.getElementById('generator-thinking-message');

  // Pre-configured code templates for user journeys
  const codeTemplates = {
    auth: {
      filename: 'tests/auth-validation.spec.ts',
      code: `import { test, expect } from '@playwright/test';\n\ntest('Autonomous User Auth Verification', async ({ page }) => {\n  // Crawl targets and locate registration nodes\n  await page.goto('/auth/login');\n  \n  // Input validation credentials\n  await page.fill('input[type="email"]', 'qa-agent@internal.net');\n  await page.fill('input[type="password"]', 'VaultSecuredPass123!');\n  \n  // Click authentication submit button\n  await page.click('button[type="submit"]');\n  \n  // Assert session persistence via cookie structures\n  const sessionToken = await page.evaluate(() => localStorage.getItem('session_jwt'));\n  expect(sessionToken).not.toBeNull();\n  \n  // Verify redirection landing node\n  await expect(page).toHaveURL(/\\/dashboard/);\n});`
    },
    cart: {
      filename: 'tests/checkout-funnel.spec.ts',
      code: `import { test, expect } from '@playwright/test';\n\ntest('Multi-Step Checkout Calculations Gate', async ({ page }) => {\n  await page.goto('/shop/catalog');\n  \n  // Target first items dynamically via metadata classes\n  await page.click('.catalog-grid .product-card:nth-child(1) button.add-to-cart');\n  await page.click('.catalog-grid .product-card:nth-child(2) button.add-to-cart');\n  \n  // Assert checkout cart subtotal sync\n  await page.goto('/shop/checkout');\n  const subtotal = await page.locator('#cart-subtotal').textContent();\n  expect(parseFloat(subtotal.replace('$', ''))).toBeGreaterThan(0);\n  \n  // Self-Healing Trigger: If standard selector fails, agent scans node maps\n  // Target element 'checkout-submit-action' instead of old 'checkout-btn'\n  await page.click('#pay-submit');\n  \n  await expect(page.locator('.success-banner')).toBeVisible();\n});`
    },
    filters: {
      filename: 'tests/data-grid-filters.spec.ts',
      code: `import { test, expect } from '@playwright/test';\n\ntest('Dynamic Data Grid Filter Assertion', async ({ page }) => {\n  await page.goto('/analytics/reports');\n  \n  // Trigger tabular filter input\n  await page.click('#dropdown-filter-category');\n  await page.check('input[value="infrastructure"]');\n  \n  // Trigger tabular search keyword\n  await page.fill('input.search-bar', 'kubernetes-cluster');\n  \n  // Assert filter counts matching records\n  const recordCount = await page.locator('.grid-row:visible').count();\n  expect(recordCount).toBe(4);\n  \n  // Audit layout height limits to ensure zero container overflow\n  const boundingBox = await page.locator('.table-viewport').boundingBox();\n  expect(boundingBox.height).toBeLessThan(600);\n});`
    },
    api: {
      filename: 'tests/network-interceptor.spec.ts',
      code: `import { test, expect } from '@playwright/test';\n\ntest('Client Resilience Under 500 Network Exception', async ({ page }) => {\n  // Intercept backend checkout submissions to simulate failure states\n  await page.route('**/api/checkout/submit', route => {\n    route.fulfill({\n      status: 500,\n      contentType: 'application/json',\n      body: JSON.stringify({ error: 'Database Write Exception' })\n    });\n  });\n  \n  await page.goto('/shop/checkout');\n  await page.click('#pay-submit');\n  \n  // Validate client displays recovery warnings instead of crashing\n  const bannerText = await page.locator('.error-notification-banner').textContent();\n  expect(bannerText).toContain('temporary checkout anomaly');\n});`
    }
  };

  let typingTimer = null;

  const typeScript = (targetKey) => {
    // Clear previous script timer
    if (typingTimer) clearTimeout(typingTimer);
    
    const sourceData = codeTemplates[targetKey];
    editorFilename.textContent = sourceData.filename;
    editorView.innerHTML = '';
    
    // Toggle thinking box simulation
    thinkingBox.style.display = 'flex';
    thinkingMsg.textContent = 'Agent is identifying page structure & user journeys...';
    generatorBadge.textContent = 'Thinking...';
    generatorBadge.className = 'badge badge-orange';

    const lines = sourceData.code.split('\n');
    let lineIdx = 0;

    const typeLine = () => {
      if (lineIdx < lines.length) {
        // Update thinking messages dynamically based on line thresholds
        if (lineIdx === 2) {
          thinkingMsg.textContent = 'Compiling DOM structure into selector definitions...';
        } else if (lineIdx === 6) {
          thinkingMsg.textContent = 'Injecting verification hooks and timeouts...';
        } else if (lineIdx === 11) {
          thinkingMsg.textContent = 'Formatting Playwright assertion clauses...';
        }

        const lineSpan = document.createElement('div');
        lineSpan.className = 'log-line';
        
        // Quick basic syntax highlighter injection for aesthetics
        let lineContent = lines[lineIdx]
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');

        // Highlight Keywords
        lineContent = lineContent.replace(/\b(import|from|const|await|async|test|expect|let)\b/g, '<span class="code-keyword">$1</span>');
        // Highlight Strings
        lineContent = lineContent.replace(/(['"`])(.*?)\1/g, '<span class="code-string">$1$2$1</span>');
        // Highlight Comments
        lineContent = lineContent.replace(/(\/\/.*)/g, '<span class="code-comment">$1</span>');
        // Highlight Functions
        lineContent = lineContent.replace(/\b(goto|fill|click|evaluate|getItem|not|toBeNull|toHaveURL|locator|textContent|toBeGreaterThan|toBeVisible|count|toBeLessThan|route|fulfill|stringify|toContain)\b/g, '<span class="code-function">$1</span>');

        lineSpan.innerHTML = lineContent || '&nbsp;';
        editorView.appendChild(lineSpan);
        
        // Autoscroll editor window
        editorView.scrollTop = editorView.scrollHeight;
        
        lineIdx++;
        // Speed scaling for typing effect
        typingTimer = setTimeout(typeLine, 80 + Math.random() * 60);
      } else {
        // Finalize
        thinkingBox.style.display = 'none';
        generatorBadge.textContent = 'Synthesized';
        generatorBadge.className = 'badge badge-green';
      }
    };

    // Initial delay simulating API roundtrip
    setTimeout(typeLine, 1200);
  };

  // Bind selector controls
  journeySelectors.forEach(sel => {
    sel.addEventListener('click', () => {
      journeySelectors.forEach(s => s.classList.remove('active'));
      sel.classList.add('active');
      const targetKey = sel.getAttribute('data-journey');
      typeScript(targetKey);
    });
  });

  // Run initial typist load on startup
  if (editorView) {
    typeScript('auth');
  }

  // ==========================================
  // LIVE TEST RUNNER LOG STREAMER
  // ==========================================
  const runBtn = document.getElementById('btn-run-suite');
  const logStream = document.getElementById('runner-log-stream');
  const runnerStatusDot = document.getElementById('runner-header-status');
  const suiteStatusBadge = document.getElementById('suite-status-badge');
  const jobsContainer = document.getElementById('suite-jobs-container');

  const jobsData = [
    { name: 'Authentication Flow & Session Persistence', selector: 0, finalState: 'success' },
    { name: 'Dynamic Product Catalog Filtering', selector: 1, finalState: 'success' },
    { name: 'Cart Calculations & Checkout Gateway', selector: 2, finalState: 'failed' },
    { name: 'Interactive Analytics Graph Export', selector: 3, finalState: 'success' }
  ];

  const logSequences = [
    { text: 'runner: Launching standard runner worker process 4...', type: 'info', delay: 100 },
    { text: 'runner: Spawning Chromium context in headless configuration.', type: 'info', delay: 200 },
    { text: 'runner: Navigating chromium worker-1 to https://test-target.env.internal/auth/login', type: 'cmd', delay: 350 },
    { text: 'runner: Entering credential parameters into DOM input nodes.', type: 'info', delay: 200 },
    { text: 'runner: SUCCESS -> session cookie token verified. Redirection landing path evaluated.', type: 'success', delay: 300 },
    { text: 'runner: Navigating chromium worker-2 to https://test-target.env.internal/shop/catalog', type: 'cmd', delay: 400 },
    { text: 'runner: Simulating search keyword inputs and sort categories...', type: 'info', delay: 300 },
    { text: 'runner: Sorting completed in 180ms. Grid layout bounds aligned.', type: 'success', delay: 250 },
    { text: 'runner: Navigating chromium worker-3 to https://test-target.env.internal/shop/checkout', type: 'cmd', delay: 350 },
    { text: 'runner: Click target element "button.checkout-btn" failed -> TimeoutError waiting for selector selector_match.', type: 'warn', delay: 500 },
    { text: 'agent: AI Analysis triggered -> DOM mutation event detected on class lists.', type: 'info', delay: 400 },
    { text: 'agent: Auto-inspecting layout. Matching semantic similarities for "checkout submit button"...', type: 'info', delay: 450 },
    { text: 'agent: Match confidence 98.7% for target: "button.checkout-submit-action#pay-submit"', type: 'success', delay: 300 },
    { text: 'agent: HEALED selector locally -> continuing suite operations with recovered selector...', type: 'success', delay: 350 },
    { text: 'runner: Attempting submission transaction API callback...', type: 'cmd', delay: 400 },
    { text: 'runner: ERROR -> API backend path returned HTTP status code 500: Database Write Exception.', type: 'error', delay: 600 },
    { text: 'runner: Assertion Failed -> Cart Checkout funnel failed to reach success-banner.', type: 'error', delay: 200 },
    { text: 'runner: Capturing visual regression snapshot and stack trace output.', type: 'info', delay: 300 },
    { text: 'runner: Navigating chromium worker-4 to https://test-target.env.internal/analytics/reports', type: 'cmd', delay: 400 },
    { text: 'runner: Executing filters. Verifying canvas coordinates...', type: 'info', delay: 300 },
    { text: 'runner: SUCCESS -> Report exports generated.', type: 'success', delay: 250 },
    { text: 'system: E2E Runner suite execution finalized. 3 passing, 1 failed.', type: 'warn', delay: 500 }
  ];

  if (runBtn) {
    runBtn.addEventListener('click', () => {
      // Disable control state
      runBtn.disabled = true;
      runnerStatusDot.style.animation = 'pulse 1s infinite';
      suiteStatusBadge.textContent = 'RUNNING';
      suiteStatusBadge.className = 'badge badge-orange';
      
      // Reset DOM state
      logStream.innerHTML = '<div class="log-line info">system: Spawning E2E testing processes...</div>';
      
      // Reset job cards
      jobsData.forEach(job => {
        const card = document.getElementById(`job-card-${job.selector}`);
        const badge = document.getElementById(`job-badge-${job.selector}`);
        const fill = document.getElementById(`job-progress-${job.selector}`);
        
        card.className = 'test-job-card active';
        badge.textContent = 'Pending';
        badge.className = 'badge badge-purple';
        fill.style.width = '0%';
      });

      let currentLogIdx = 0;
      let activeJobIdx = 0;

      const appendNextLog = () => {
        if (currentLogIdx < logSequences.length) {
          const step = logSequences[currentLogIdx];
          
          // Log output
          const logLine = document.createElement('div');
          logLine.className = `log-line ${step.type}`;
          logLine.textContent = `[${new Date().toLocaleTimeString()}] ${step.text}`;
          logStream.appendChild(logLine);
          logStream.scrollTop = logStream.scrollHeight;

          // Manage job card progress states incrementally
          if (currentLogIdx === 2) {
            updateJobProgress(0, 50, 'Running', 'badge-cyan');
          } else if (currentLogIdx === 4) {
            updateJobProgress(0, 100, 'Pass', 'badge-green', 'success');
            updateJobProgress(1, 20, 'Running', 'badge-cyan');
          } else if (currentLogIdx === 6) {
            updateJobProgress(1, 60, 'Running', 'badge-cyan');
          } else if (currentLogIdx === 8) {
            updateJobProgress(1, 100, 'Pass', 'badge-green', 'success');
            updateJobProgress(2, 10, 'Running', 'badge-cyan');
          } else if (currentLogIdx === 10) {
            updateJobProgress(2, 40, 'Healing', 'badge-orange');
          } else if (currentLogIdx === 13) {
            updateJobProgress(2, 70, 'Running', 'badge-cyan');
          } else if (currentLogIdx === 16) {
            updateJobProgress(2, 100, 'Failed', 'badge-red', 'failed');
            updateJobProgress(3, 20, 'Running', 'badge-cyan');
          } else if (currentLogIdx === 18) {
            updateJobProgress(3, 70, 'Running', 'badge-cyan');
          } else if (currentLogIdx === 20) {
            updateJobProgress(3, 100, 'Pass', 'badge-green', 'success');
          }

          currentLogIdx++;
          setTimeout(appendNextLog, step.delay);
        } else {
          // Execution complete
          runBtn.disabled = false;
          runnerStatusDot.style.animation = 'none';
          suiteStatusBadge.textContent = 'RUN FAILED';
          suiteStatusBadge.className = 'badge badge-red';
        }
      };

      const updateJobProgress = (jobIdx, pct, txt, badgeClass, cardFinalClass) => {
        const card = document.getElementById(`job-card-${jobIdx}`);
        const badge = document.getElementById(`job-badge-${jobIdx}`);
        const fill = document.getElementById(`job-progress-${jobIdx}`);
        
        fill.style.width = `${pct}%`;
        badge.textContent = txt;
        badge.className = `badge ${badgeClass}`;
        
        if (cardFinalClass) {
          card.className = `test-job-card ${cardFinalClass}`;
        }
      };

      // Initial execution delay
      setTimeout(appendNextLog, 400);
    });
  }

  // ==========================================
  // RELEASE READINESS SVG RADIAL ANIMATION
  // ==========================================
  const percentageVal = document.getElementById('readiness-percentage-value');
  const radialFill = document.getElementById('readiness-radial-fill');

  function triggerReadinessAnimation() {
    if (!radialFill || !percentageVal) return;
    
    // Set circle circumference
    const circumference = 628; // 2 * pi * 100
    radialFill.style.strokeDasharray = circumference;
    
    // Reset state
    radialFill.style.strokeDashoffset = circumference;
    percentageVal.textContent = '0%';
    
    // Animate radial values
    setTimeout(() => {
      const targetPercent = 94; // Target value
      const targetOffset = circumference - (targetPercent / 100) * circumference;
      radialFill.style.strokeDashoffset = targetOffset;
      
      // Count up percentage text
      let currentVal = 0;
      const countInterval = setInterval(() => {
        if (currentVal < targetPercent) {
          currentVal++;
          percentageVal.textContent = `${currentVal}%`;
        } else {
          clearInterval(countInterval);
        }
      }, 15);
    }, 200);
  }

  // ==========================================
  // CHART HEIGHT ANIMATION
  // ==========================================
  function triggerChartAnimations() {
    const bars = document.querySelectorAll('.chart-bar');
    bars.forEach(bar => {
      const value = bar.parentElement.parentElement.querySelector('.chart-bar-tooltip').textContent;
      const targetPct = bar.parentElement.parentElement.querySelector('.chart-bar').getAttribute('data-value');
      
      // Reset height
      bar.style.height = '0%';
      
      // Scale height up with smooth transitions
      setTimeout(() => {
        // We scale the bar heights based on target database attributes
        // Defects chart uses max 40 defects. Deployments chart uses max 30 deployments
        const chartId = bar.closest('.chart-container').id;
        let percentageHeight = 0;
        
        if (chartId === 'chart-defects') {
          percentageHeight = (parseFloat(targetPct) / 40) * 100;
        } else {
          percentageHeight = (parseFloat(targetPct) / 30) * 100;
        }
        
        bar.style.height = `${percentageHeight}%`;
      }, 100);
    });
  }

  // Trigger metrics layout heights initially if visible on boot
  const activeTab = document.querySelector('.tab-view.active');
  if (activeTab && activeTab.id === 'tab-metrics') {
    triggerChartAnimations();
  } else if (activeTab && activeTab.id === 'tab-readiness') {
    triggerReadinessAnimation();
  }

});
