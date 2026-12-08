const { chromium } = require('@playwright/test');

async function debugOverflow() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.setViewportSize({ width: 375, height: 667 });
  
  await page.goto('http://localhost:8000/index.html', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  
  const overflowDetails = await page.evaluate(() => {
    const viewport = window.innerWidth;
    const elements = [];
    
    // Find all elements that stick out past viewport
    document.querySelectorAll('*').forEach(el => {
      const rect = el.getBoundingClientRect();
      
      if (rect.right > viewport && rect.width > 0 && rect.width < 1000) {
        // Skip hidden elements
        const style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') return;
        
        elements.push({
          tag: el.tagName,
          id: el.id || '(empty)',
          className: el.className.substring(0, 60) || '(empty)',
          right: Math.round(rect.right),
          width: Math.round(rect.width),
          left: Math.round(rect.left),
          display: style.display,
          position: style.position,
          overflow: Math.round(rect.right - viewport),
          isParent: el.children.length > 0
        });
      }
    });
    
    return elements.sort((a, b) => b.overflow - a.overflow).slice(0, 20);
  });
  
  console.log('\n📋 TOP OVERFLOWING ELEMENTS (iPhone SE 375px):');
  console.log('='.repeat(80));
  
  overflowDetails.forEach((el, idx) => {
    console.log(`\n${idx + 1}. ${el.tag}#${el.id}`);
    console.log(`   Class: ${el.className}`);
    console.log(`   Position: ${el.position} | Display: ${el.display}`);
    console.log(`   Width: ${el.width}px | Left: ${el.left}px | Right: ${el.right}px`);
    console.log(`   ⚠️ OVERFLOW: ${el.overflow}px beyond viewport (375px)`);
  });
  
  // Also check the body element itself
  const bodyMetrics = await page.evaluate(() => {
    const body = document.body;
    const rect = body.getBoundingClientRect();
    return {
      bodyRight: Math.round(rect.right),
      bodyWidth: Math.round(rect.width),
      bodyLeft: Math.round(rect.left),
      scrollWidth: body.scrollWidth,
      scrollHeight: body.scrollHeight,
      htmlScrollWidth: document.documentElement.scrollWidth,
    };
  });
  
  console.log('\n' + '='.repeat(80));
  console.log('📊 DOCUMENT METRICS:');
  console.log(`   Body rect.right: ${bodyMetrics.bodyRight}px`);
  console.log(`   Body rect.width: ${bodyMetrics.bodyWidth}px`);
  console.log(`   Body rect.left: ${bodyMetrics.bodyLeft}px`);
  console.log(`   Body scrollWidth: ${bodyMetrics.scrollWidth}px`);
  console.log(`   HTML scrollWidth: ${bodyMetrics.htmlScrollWidth}px`);
  
  await browser.close();
}

debugOverflow().catch(console.error);
