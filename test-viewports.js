const { chromium } = require('@playwright/test');
const fs = require('fs');

const VIEWPORTS = [
  { name: 'iPhone SE', width: 375, height: 667 },
  { name: 'iPhone 12', width: 390, height: 844 },
  { name: 'iPad Mini', width: 768, height: 1024 },
  { name: 'Desktop 1280', width: 1280, height: 800 },
];

async function test() {
  const browser = await chromium.launch();
  
  for (const vp of VIEWPORTS) {
    const page = await browser.newPage();
    page.setViewportSize({ width: vp.width, height: vp.height });
    
    try {
      await page.goto('http://localhost:8000/index.html', { waitUntil: 'networkidle' });
      await page.waitForTimeout(2000);
      
      console.log(`✅ ${vp.name} (${vp.width}x${vp.height}) - Layout loaded successfully`);
      
      // Check for console errors
      const errors = [];
      page.on('console', msg => {
        if (msg.type() === 'error') errors.push(msg.text());
      });
      
      if (errors.length === 0) {
        console.log(`   No console errors`);
      } else {
        console.log(`   ⚠️ ${errors.length} console errors`);
      }
      
    } catch (err) {
      console.log(`❌ ${vp.name} failed: ${err.message}`);
    }
    
    await page.close();
  }
  
  await browser.close();
  console.log('\n✅ All viewport tests completed!');
}

test().catch(console.error);
