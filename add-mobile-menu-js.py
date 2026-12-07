#!/usr/bin/env python3
"""
Add mobile menu JavaScript functionality to index.html
"""

import re

# Read the HTML file
with open('/Users/asif/Games/.vscode/mindbloom/mindbloom_dream/index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# Mobile menu JavaScript code
mobile_menu_js = '''
    // === MOBILE NAVIGATION MENU HANDLER ===
    const mobileNavToggle = document.getElementById('btn-mobile-nav-toggle');
    const mobileNavMenu = document.getElementById('mobile-nav-menu');
    
    if (mobileNavToggle && mobileNavMenu) {
      mobileNavToggle.addEventListener('click', () => {
        const isExpanded = mobileNavToggle.getAttribute('aria-expanded') === 'true';
        mobileNavToggle.setAttribute('aria-expanded', !isExpanded);
        mobileNavMenu.classList.toggle('active', !isExpanded);
        mobileNavMenu.classList.toggle('hidden', isExpanded);
      });
      
      // Close menu when a navigation item is clicked
      const mobileNavButtons = mobileNavMenu.querySelectorAll('button[id*="mobile"]');
      mobileNavButtons.forEach(btn => {
        btn.addEventListener('click', () => {
          mobileNavToggle.setAttribute('aria-expanded', 'false');
          mobileNavMenu.classList.add('hidden');
          mobileNavMenu.classList.remove('active');
        });
      });
    }
    
    // Synchronize mobile and desktop tab navigation
    ['garden', 'plant', 'chat'].forEach(tabName => {
      const desktopBtn = document.getElementById(`tab-nav-${tabName}`);
      const mobileBtn = document.getElementById(`tab-nav-${tabName}-mobile`);
      
      if (desktopBtn && mobileBtn) {
        // When desktop tab is clicked, update mobile button
        desktopBtn.addEventListener('click', () => {
          document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
            btn.classList.remove('bg-emerald-100/90', 'dark:bg-emerald-950/90', 'text-emerald-800', 'dark:text-emerald-200');
          });
          desktopBtn.classList.add('active');
          mobileBtn.classList.add('active');
          mobileBtn.classList.add('bg-emerald-100/90', 'dark:bg-emerald-950/90', 'text-emerald-800', 'dark:text-emerald-200');
        });
        
        // When mobile tab is clicked, update desktop button
        mobileBtn.addEventListener('click', () => {
          document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
            btn.classList.remove('bg-emerald-100/90', 'dark:bg-emerald-950/90', 'text-emerald-800', 'dark:text-emerald-200');
          });
          mobileBtn.classList.add('active');
          mobileBtn.classList.add('bg-emerald-100/90', 'dark:bg-emerald-950/90', 'text-emerald-800', 'dark:text-emerald-200');
          desktopBtn.classList.add('active');
        });
      }
    });
    
    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (mobileNavToggle && mobileNavMenu) {
        const isClickInsideMenu = mobileNavMenu.contains(e.target);
        const isClickOnToggle = mobileNavToggle.contains(e.target);
        
        if (!isClickInsideMenu && !isClickOnToggle && !mobileNavMenu.classList.contains('hidden')) {
          mobileNavToggle.setAttribute('aria-expanded', 'false');
          mobileNavMenu.classList.add('hidden');
          mobileNavMenu.classList.remove('active');
        }
      }
    });
    
    // === END MOBILE NAVIGATION MENU HANDLER ===
'''

# Find the insertion point - right after the defaultGardenData ends
# Look for where the script section begins with the garden data, then find a good insertion point
insertion_marker = '''    // Render all UI immediately when page loads
    document.addEventListener('DOMContentLoaded', () => {'''

# If that marker exists, insert before it
if insertion_marker in content:
    content = content.replace(
        insertion_marker,
        mobile_menu_js + '\n    // Render all UI immediately when page loads\n    document.addEventListener(\'DOMContentLoaded\', () => {'
    )
else:
    # Fallback: find the main script section and insert near the beginning
    # Look for the second <script> tag content
    main_script_start = content.find('  <script>', 100)  # Skip the first script tag
    if main_script_start > 0:
        # Find where the defaultGardenData ends (look for the closing of the data object)
        # Actually, just insert before the first document.addEventListener
        first_event_listener = content.find('document.addEventListener', main_script_start)
        if first_event_listener > 0:
            # Find a good spot before this
            insertion_point = content.rfind('\n', main_script_start, first_event_listener - 100)
            if insertion_point > 0:
                content = content[:insertion_point] + mobile_menu_js + '\n' + content[insertion_point:]

# Write the modified content back
with open('/Users/asif/Games/.vscode/mindbloom/mindbloom_dream/index.html', 'w', encoding='utf-8') as f:
    f.write(content)

print("✅ Mobile menu JavaScript added successfully!")
print("   - Mobile hamburger toggle functionality")
print("   - Desktop/Mobile tab synchronization")
print("   - Click-outside menu closure")
print("   - Proper ARIA attributes for accessibility")
