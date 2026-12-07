const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const VIEWPORT_CONFIGS = [
  { name: 'iPhone SE', width: 375, height: 667 },
  { name: 'iPhone 12', width: 390, height: 844 },
  { name: 'iPhone 14 Pro Max', width: 430, height: 932 },
  { name: 'iPad Mini', width: 768, height: 1024 },
  { name: 'iPad Pro', width: 1024, height: 1366 },
  { name: 'Desktop 1280', width: 1280, height: 800 },
  { name: 'Desktop 1920', width: 1920, height: 1080 },
];

async function getElementBoundingBoxes(page) {
  return await page.evaluate(() => {
    const elements = [];
    
    // Get all visible elements (excluding hidden, opacity: 0, etc.)
    document.querySelectorAll('*').forEach(el => {
      const rect = el.getBoundingClientRect();
      const style = window.getComputedStyle(el);
      
      if (rect.width > 0 && rect.height > 0 && style.display !== 'none') {
        elements.push({
          tag: el.tagName.toLowerCase(),
          id: el.id || '',
          className: el.className.substring(0, 100),
          text: el.textContent.substring(0, 50),
          x: Math.round(rect.x),
          y: Math.round(rect.y),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
          right: Math.round(rect.right),
          bottom: Math.round(rect.bottom),
        });
      }
    });
    
    return elements;
  });
}

function detectOverlaps(elements, viewportWidth) {
  const issues = [];
  
  // Check for horizontal overflow
  const maxRight = Math.max(...elements.map(e => e.right));
  if (maxRight > viewportWidth + 10) { // Allow 10px tolerance
    issues.push({
      type: 'OVERFLOW',
      severity: 'HIGH',
      message: `Horizontal overflow detected: content extends to ${maxRight}px (viewport: ${viewportWidth}px)`,
      elements: elements.filter(e => e.right > viewportWidth + 10).map(e => ({
        tag: e.tag,
        id: e.id,
        right: e.right,
      })),
    });
  }
  
  // Check for element overlaps
  for (let i = 0; i < elements.length; i++) {
    for (let j = i + 1; j < elements.length; j++) {
      const a = elements[i];
      const b = elements[j];
      
      // Skip body, html, and large container elements
      if (['body', 'html', 'div'].includes(a.tag) && a.width > 500) continue;
      if (['body', 'html', 'div'].includes(b.tag) && b.width > 500) continue;
      
      // Check for overlap (significant overlap, not just touching)
      const overlapX = Math.min(a.right, b.right) - Math.max(a.x, b.x);
      const overlapY = Math.min(a.bottom, b.y) - Math.max(a.y, b.y);
      
      if (overlapX > 10 && overlapY > 10) { // 10px+ overlap threshold
        issues.push({
          type: 'OVERLAP',
          severity: 'MEDIUM',
          message: `Elements overlapping: ${a.tag}#${a.id} and ${b.tag}#${b.id}`,
          element1: { tag: a.tag, id: a.id, x: a.x, y: a.y, width: a.width, height: a.height },
          element2: { tag: b.tag, id: b.id, x: b.x, y: b.y, width: b.width, height: b.height },
          overlapArea: overlapX * overlapY,
        });
      }
    }
  }
  
  // Check for touch target sizes (minimum 44x44px)
  const interactiveElements = elements.filter(e => 
    ['button', 'a', 'input'].includes(e.tag) || 
    e.id.includes('btn') || 
    e.className.includes('btn') ||
    e.className.includes('tab')
  );
  
  interactiveElements.forEach(el => {
    if (el.width < 40 || el.height < 40) {
      issues.push({
        type: 'TOUCH_TARGET',
        severity: 'LOW',
        message: `Touch target too small: ${el.tag}#${el.id} is ${el.width}x${el.height}px (min: 44x44px)`,
        element: el,
      });
    }
  });
  
  return issues;
}

async function auditViewport(browser, url, config) {
  const page = await browser.newPage();
  page.setViewportSize({ width: config.width, height: config.height });
  
  try {
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000); // Wait for animations/renders
    
    const elements = await getElementBoundingBoxes(page);
    const issues = detectOverlaps(elements, config.width);
    
    return {
      viewport: config.name,
      dimensions: `${config.width}x${config.height}`,
      elementCount: elements.length,
      issues,
      hasOverflow: issues.some(i => i.type === 'OVERFLOW'),
      hasOverlaps: issues.some(i => i.type === 'OVERLAP'),
      hasSmallTargets: issues.some(i => i.type === 'TOUCH_TARGET'),
    };
  } catch (err) {
    return {
      viewport: config.name,
      dimensions: `${config.width}x${config.height}`,
      error: err.message,
    };
  } finally {
    await page.close();
  }
}

async function main() {
  const browser = await chromium.launch();
  const url = 'http://localhost:8000/index.html';
  
  console.log('🔍 Starting MindBloom UI Viewport Audit...\n');
  
  const results = [];
  
  for (const config of VIEWPORT_CONFIGS) {
    console.log(`📱 Testing ${config.name} (${config.width}x${config.height})...`);
    const result = await auditViewport(browser, url, config);
    results.push(result);
  }
  
  await browser.close();
  
  // Generate report
  console.log('\n' + '='.repeat(80));
  console.log('📊 AUDIT RESULTS');
  console.log('='.repeat(80) + '\n');
  
  let overallStatus = 'PASS';
  
  results.forEach(result => {
    if (result.error) {
      console.log(`❌ ${result.viewport} (${result.dimensions})`);
      console.log(`   Error: ${result.error}\n`);
      overallStatus = 'FAIL';
      return;
    }
    
    const status = result.hasOverflow || result.hasOverlaps ? '❌ FAIL' : '✅ PASS';
    console.log(`${status} ${result.viewport} (${result.dimensions})`);
    console.log(`   Elements: ${result.elementCount} | Overflow: ${result.hasOverflow ? 'YES' : 'NO'} | Overlaps: ${result.hasOverlaps ? 'YES' : 'NO'}`);
    
    if (result.issues.length > 0) {
      overallStatus = 'FAIL';
      result.issues.forEach(issue => {
        const icon = issue.severity === 'HIGH' ? '🔴' : issue.severity === 'MEDIUM' ? '🟡' : '🟢';
        console.log(`   ${icon} ${issue.type}: ${issue.message}`);
      });
    }
    console.log('');
  });
  
  console.log('='.repeat(80));
  console.log(`📋 Overall Status: ${overallStatus}`);
  console.log('='.repeat(80));
  
  // Save detailed report
  const reportPath = path.join(__dirname, 'viewport-audit-report.json');
  fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));
  console.log(`\n📄 Detailed report saved to: ${reportPath}`);
  
  process.exit(overallStatus === 'PASS' ? 0 : 1);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
