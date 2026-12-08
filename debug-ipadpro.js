const { chromium } = require('@playwright/test');

async function debugIPadPro() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.setViewportSize({ width: 1024, height: 1366 });
  
  await page.goto('http://localhost:8000/index.html', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  
  const overflowDetails = await page.evaluate(() => {
    const viewport = window.innerWidth;
    const elements = [];
    
    document.querySelectorAll('*').forEach(el => {
      const rect = el.getBoundingClientRect();
      
      if (rect.right > viewport && rect.width > 0 && rect.width < 2000) {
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
        });
      }
    });
    
    return elements.sort((a, b) => b.overflow - a.overflow).slice(0, 15);
  });
  
  console.log('\n📋 TOP OVERFLOWING ELEMENTS (iPad Pro 1024px):');
  console.log('='.repeat(80));
  
  if (overflowDetails.length === 0) {
    console.log('✅ No overflowing elements found!');
  } else {
    overflowDetails.forEach((el, idx) => {
      console.log(`\n${idx + 1}. ${el.tag}#${el.id}`);
      console.log(`   Class: ${el.className}`);
      console.log(`   Position: ${el.position} | Display: ${el.display}`);
      console.log(`   Width: ${el.width}px | Left: ${el.left}px | Right: ${el.right}px`);
      console.log(`   ⚠️ OVERFLOW: ${el.overflow}px beyond viewport (1024px)`);
    });
  }
  
  await browser.close();
}

debugIPadPro().catch(console.error);
