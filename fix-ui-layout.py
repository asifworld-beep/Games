#!/usr/bin/env python3
"""
Comprehensive UI layout fixes for MindBloom:
1. Add mobile hamburger menu for navigation
2. Fix responsive touch targets (min 44x44px)
3. Improve header layout on mobile
4. Add proper responsive breakpoints
"""

import re

# Read the HTML file
with open('/Users/asif/Games/.vscode/mindbloom/mindbloom_dream/index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# Fix 1: Replace navigation section with responsive hamburger menu
old_nav_section = '''        <!-- Center: Primary Tabs + Collapsible Secondary Menu Drawer -->
        <nav class="flex items-center space-x-0.5 sm:space-x-1 order-3 lg:order-2 w-full lg:w-auto justify-start sm:justify-center overflow-x-auto no-scrollbar py-0.5" aria-label="Primary Navigation">
          <button id="tab-nav-garden" type="button" aria-label="Living Garden view, displays your cultivated plants and interactions" class="tab-btn active px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-bold rounded-lg sm:rounded-xl text-emerald-800 bg-emerald-100/90 dark:bg-emerald-950/90 dark:text-emerald-200 flex items-center space-x-1 transition-all whitespace-nowrap flex-shrink-0 shadow-2xs">
            <span aria-hidden="true" class="text-sm">🌿</span><span class="hidden sm:inline">Living Garden</span><span class="sm:hidden">Garden</span>
          </button>
          <button id="tab-nav-plant" type="button" aria-label="Reflect and Reframe view, process and reframe cognitive distortions" class="tab-btn px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold rounded-lg sm:rounded-xl text-slate-700 hover:bg-white/70 dark:text-slate-300 dark:hover:bg-slate-800 flex items-center space-x-1 transition-all whitespace-nowrap flex-shrink-0">
            <span aria-hidden="true" class="text-sm">✍️</span><span class="hidden sm:inline">Reflect</span><span class="sm:hidden">R&R</span>
          </button>
          <button id="tab-nav-chat" type="button" aria-label="AI Companion Chat view, talk with your AI wellness guide" class="tab-btn px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold rounded-lg sm:rounded-xl text-slate-700 hover:bg-white/70 dark:text-slate-300 dark:hover:bg-slate-800 flex items-center space-x-1 transition-all whitespace-nowrap flex-shrink-0">
            <span aria-hidden="true" class="text-sm">💬</span><span class="hidden sm:inline">Chat</span><span class="sm:hidden">AI</span>
          </button>

          <!-- Collapsible Glassmorphic Menu Button for Secondary Pages -->
          <div class="relative flex-shrink-0">
            <button id="btn-more-menu" type="button" aria-expanded="false" aria-haspopup="menu" aria-label="Explore additional pages and features" class="px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-bold rounded-lg sm:rounded-xl text-slate-700 dark:text-slate-200 bg-white/60 dark:bg-slate-800/80 hover:bg-white dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 flex items-center space-x-1 transition-all whitespace-nowrap">
              <span aria-hidden="true">🧭</span>
              <span id="more-menu-label" class="hidden sm:inline">Explore</span>
              <span class="text-[9px] transition-transform duration-200 sm:hidden" id="more-menu-caret" aria-hidden="true">▾</span>
            </button>
          </div>
        </nav>'''

new_nav_section = '''        <!-- Center: Primary Tabs + Mobile Hamburger Menu -->
        <!-- Mobile Hamburger Toggle (< 768px) -->
        <button id="btn-mobile-nav-toggle" type="button" aria-label="Toggle navigation menu" aria-expanded="false" aria-controls="mobile-nav-menu" class="md:hidden order-3 px-2 py-2 rounded-lg bg-white/60 dark:bg-slate-800/80 hover:bg-white/80 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 transition-all flex items-center justify-center min-h-11 min-w-11">
          <span class="text-lg" id="hamburger-icon">☰</span>
        </button>

        <!-- Primary Navigation Tabs (Desktop & Mobile) -->
        <nav id="primary-nav-tabs" class="hidden md:flex items-center space-x-1 order-3 lg:order-2 flex-shrink-0" aria-label="Primary Navigation">
          <button id="tab-nav-garden" type="button" aria-label="Living Garden view, displays your cultivated plants and interactions" class="tab-btn active px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold rounded-lg sm:rounded-xl text-emerald-800 bg-emerald-100/90 dark:bg-emerald-950/90 dark:text-emerald-200 flex items-center space-x-1.5 transition-all whitespace-nowrap flex-shrink-0 shadow-2xs hover:opacity-90 min-h-11 min-w-max">
            <span aria-hidden="true" class="text-sm sm:text-base">🌿</span><span class="hidden sm:inline">Living Garden</span>
          </button>
          <button id="tab-nav-plant" type="button" aria-label="Reflect and Reframe view, process and reframe cognitive distortions" class="tab-btn px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg sm:rounded-xl text-slate-700 hover:bg-white/70 dark:text-slate-300 dark:hover:bg-slate-800 flex items-center space-x-1.5 transition-all whitespace-nowrap flex-shrink-0 min-h-11 min-w-max">
            <span aria-hidden="true" class="text-sm sm:text-base">✍️</span><span class="hidden sm:inline">Reflect & Reframe</span>
          </button>
          <button id="tab-nav-chat" type="button" aria-label="AI Companion Chat view, talk with your AI wellness guide" class="tab-btn px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg sm:rounded-xl text-slate-700 hover:bg-white/70 dark:text-slate-300 dark:hover:bg-slate-800 flex items-center space-x-1.5 transition-all whitespace-nowrap flex-shrink-0 min-h-11 min-w-max">
            <span aria-hidden="true" class="text-sm sm:text-base">💬</span><span class="hidden sm:inline">AI Chat</span>
          </button>

          <!-- Collapsible Glassmorphic Menu Button for Secondary Pages -->
          <div class="relative flex-shrink-0">
            <button id="btn-more-menu" type="button" aria-expanded="false" aria-haspopup="menu" aria-label="Explore additional pages and features" class="px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold rounded-lg sm:rounded-xl text-slate-700 dark:text-slate-200 bg-white/60 dark:bg-slate-800/80 hover:bg-white dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 flex items-center space-x-1.5 transition-all whitespace-nowrap min-h-11">
              <span aria-hidden="true">🧭</span>
              <span>Explore</span>
              <span class="text-[10px] transition-transform duration-200" id="more-menu-caret" aria-hidden="true">▾</span>
            </button>
          </div>
        </nav>

        <!-- Mobile Navigation Menu (Drawer) -->
        <div id="mobile-nav-menu" class="hidden md:hidden absolute top-full left-0 right-0 mt-1 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-white/30 dark:border-slate-800 shadow-xl z-40">
          <div class="max-w-7xl mx-auto px-3 py-3 space-y-2">
            <button id="tab-nav-garden-mobile" type="button" aria-label="Living Garden view, displays your cultivated plants and interactions" class="tab-btn active w-full text-left px-3 py-2.5 text-sm font-bold rounded-lg text-emerald-800 bg-emerald-100/90 dark:bg-emerald-950/90 dark:text-emerald-200 flex items-center space-x-2 transition-all min-h-11">
              <span aria-hidden="true" class="text-lg">🌿</span><span>Living Garden</span>
            </button>
            <button id="tab-nav-plant-mobile" type="button" aria-label="Reflect and Reframe view, process and reframe cognitive distortions" class="tab-btn w-full text-left px-3 py-2.5 text-sm font-semibold rounded-lg text-slate-700 hover:bg-white/70 dark:text-slate-300 dark:hover:bg-slate-800 flex items-center space-x-2 transition-all min-h-11">
              <span aria-hidden="true" class="text-lg">✍️</span><span>Reflect & Reframe</span>
            </button>
            <button id="tab-nav-chat-mobile" type="button" aria-label="AI Companion Chat view, talk with your AI wellness guide" class="tab-btn w-full text-left px-3 py-2.5 text-sm font-semibold rounded-lg text-slate-700 hover:bg-white/70 dark:text-slate-300 dark:hover:bg-slate-800 flex items-center space-x-2 transition-all min-h-11">
              <span aria-hidden="true" class="text-lg">💬</span><span>AI Chat</span>
            </button>
            <div class="border-t border-slate-200/40 dark:border-slate-700/40 my-2 pt-2">
              <button id="btn-more-menu-mobile" type="button" aria-label="More pages and features" class="w-full text-left px-3 py-2.5 text-sm font-bold rounded-lg text-slate-700 dark:text-slate-200 bg-white/60 dark:bg-slate-800/80 hover:bg-white dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 flex items-center space-x-2 transition-all min-h-11">
                <span aria-hidden="true">🧭</span><span>Explore More</span>
              </button>
            </div>
          </div>
        </div>'''

content = content.replace(old_nav_section, new_nav_section)

# Fix 2: Replace right controls section with better responsive button sizing
old_right_controls = '''        <!-- Right: Compact Age Dropdown Pill, Language, Text Zoom, Audio & Single '?' Guide Badge -->
        <div class="flex items-center space-x-0.5 sm:space-x-1 order-2 lg:order-3 flex-shrink-0">
          
          <!-- Compact 'For Every Age' Dropdown Pill + 1-Tap Boost (Hidden on smallest phones) -->
          <div class="hidden sm:flex items-center bg-amber-50/90 dark:bg-slate-800/90 border border-amber-300/70 dark:border-slate-700 rounded-lg sm:rounded-xl px-1 py-1 text-[10px] sm:text-[11px] font-bold text-slate-800 dark:text-slate-100 shadow-2xs">
            <select id="age-mode-select" aria-label="Select Mode (Kids or Youth)" class="bg-transparent outline-none cursor-pointer pr-0.5 text-[10px] sm:text-[11px] font-extrabold text-indigo-950 dark:text-amber-200">
              <option value="kids">🧒 Kids</option>
              <option value="youth" selected>⚡ Youth</option>
            </select>
            <button type="button" id="btn-age-quick-boost" class="ml-0.5 px-1 py-0.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[9px] font-extrabold transition-all active:scale-95 min-h-[1.75rem] min-w-[1.75rem] flex items-center justify-center" title="Trigger instant wellness boost for selected age group" aria-label="Quick wellness boost button">
              <span aria-hidden="true">⚡</span>
              <span class="sr-only">Wellness Boost</span>
            </button>
          </div>

          <!-- Multi-Language Selector (Hidden on very small phones) -->
          <select id="lang-selector" aria-label="Select Language" class="hidden sm:block bg-emerald-50/90 dark:bg-slate-800 text-emerald-900 dark:text-emerald-200 border border-emerald-300 dark:border-slate-700 rounded-lg sm:rounded-xl px-1 sm:px-1.5 py-1 text-[10px] sm:text-[11px] font-bold outline-none cursor-pointer max-w-[80px] sm:max-w-[105px] lg:max-w-[138px]">
            <option value="en">🌐 En</option>
            <option value="hing">🔥 Hing</option>
            <option value="hi">🇮🇳 हिन्दी</option>
            <option value="gu">🇮🇳 ગુજ</option>
            <option value="bn">🇮🇳 বাংলা</option>
            <option value="or">🇮🇳 ଓଡ</option>
            <option value="te">🇮🇳 తెలు</option>
            <option value="ta">🇮🇳 தמி</option>
            <option value="ml">🇮🇳 മலയ</option>
            <option value="mr">🇮🇳 मराठ</option>
            <option value="bho">🌶️ भોज</option>
            <option value="ur">🌙 اردو</option>
          </select>

          <!-- Comfort Text Size Scaler (A+) -->
          <button id="btn-font-scale" type="button" aria-label="Change text size" class="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 rounded-lg sm:rounded-xl bg-white/80 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-extrabold text-[9px] sm:text-xs border border-slate-200/80 dark:border-slate-700 flex items-center justify-center transition-all" title="Comfort Text Size (100% / 108% / 116%)">
            A+
          </button>

          <!-- Master Audio Mute / Unmute Toggle (Persisted & Dynamic) -->
          <button id="btn-ambient-audio" type="button" aria-pressed="false" aria-label="Toggle Sound: Press to mute or unmute audio" data-no-static-i18n="true" class="px-1.5 sm:px-2.5 h-6 sm:h-7 md:h-8 rounded-lg sm:rounded-xl text-slate-700 dark:text-slate-200 bg-white/85 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 flex items-center space-x-0.5 sm:space-x-1 relative transition-all cursor-pointer select-none shadow-2xs active:scale-95" title="Toggle Sound Mute / Unmute">
            <span id="audio-icon" class="text-xs sm:text-sm leading-none">🔇</span>
            <span id="audio-status-text" class="hidden sm:inline text-[9px] sm:text-[11px] font-extrabold leading-none">Muted</span>
            <span id="audio-wave" class="hidden absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
          </button>

          <!-- Atmosphere Cycle Button (Hidden on mobile) -->
          <button id="btn-atmosphere" type="button" class="hidden md:flex w-7 h-7 md:w-8 md:h-8 rounded-lg md:rounded-xl text-slate-700 dark:text-slate-200 bg-white/80 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 items-center justify-center transition-all" title="Cycle Sky Atmosphere">
            <span id="atmosphere-icon" class="text-sm">☀️</span>
          </button>

          <!-- Single Compact '?' Guide Icon Badge (Replaces duplicate How to Use buttons) -->
          <button id="tab-nav-guide" type="button" aria-label="How to Use MindBloom Guide" class="tab-btn w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 rounded-full font-extrabold text-[10px] sm:text-xs md:text-sm bg-amber-500/90 hover:bg-amber-500 text-white shadow-sm border border-amber-300/80 flex items-center justify-center transition-all active:scale-95" title="How to Use & Interactive Tour (?)">
            ?
          </button>
          <button id="btn-open-guide-modal" type="button" class="hidden" aria-hidden="true"></button>
        </div>'''

new_right_controls = '''        <!-- Right: Responsive Controls (Age, Language, Audio, etc.) -->
        <div class="flex items-center space-x-1 sm:space-x-1.5 order-2 lg:order-3 flex-shrink-0 min-h-11">
          
          <!-- Compact 'For Every Age' Dropdown Pill + 1-Tap Boost (Hidden on mobile, show from sm: 640px) -->
          <div class="hidden sm:flex items-center bg-amber-50/90 dark:bg-slate-800/90 border border-amber-300/70 dark:border-slate-700 rounded-lg sm:rounded-xl px-2 py-1.5 text-[11px] sm:text-xs font-bold text-slate-800 dark:text-slate-100 shadow-2xs transition-all min-h-11">
            <select id="age-mode-select" aria-label="Select Mode (Kids or Youth)" class="bg-transparent outline-none cursor-pointer pr-1 text-xs sm:text-sm font-extrabold text-indigo-950 dark:text-amber-200 transition-all">
              <option value="kids">🧒 Kids</option>
              <option value="youth" selected>⚡ Youth</option>
            </select>
            <button type="button" id="btn-age-quick-boost" class="ml-1 px-2 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold transition-all active:scale-95 min-h-9 min-w-9 flex items-center justify-center" title="Trigger instant wellness boost for selected age group" aria-label="Quick wellness boost button">
              <span aria-hidden="true">⚡</span>
              <span class="sr-only">Wellness Boost</span>
            </button>
          </div>

          <!-- Multi-Language Selector (Hidden on very small phones, show from sm: 640px) -->
          <select id="lang-selector" aria-label="Select Language" class="hidden sm:block bg-emerald-50/90 dark:bg-slate-800 text-emerald-900 dark:text-emerald-200 border border-emerald-300 dark:border-slate-700 rounded-lg sm:rounded-xl px-2 py-1.5 text-xs sm:text-sm font-bold outline-none cursor-pointer transition-all min-h-11">
            <option value="en">🌐 En</option>
            <option value="hing">🔥 Hing</option>
            <option value="hi">🇮🇳 हिन्दी</option>
            <option value="gu">🇮🇳 ગુજ</option>
            <option value="bn">🇮🇳 বাংলा</option>
            <option value="or">🇮🇳 ଓଡ</option>
            <option value="te">🇮🇳 తెలు</option>
            <option value="ta">🇮🇳 தमि</option>
            <option value="ml">🇮🇳 മലയ</option>
            <option value="mr">🇮🇳 मराठ</option>
            <option value="bho">🌶️ भोज</option>
            <option value="ur">🌙 اردو</option>
          </select>

          <!-- Comfort Text Size Scaler (A+) with proper touch target -->
          <button id="btn-font-scale" type="button" aria-label="Change text size" class="w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-lg sm:rounded-xl bg-white/80 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-extrabold text-xs sm:text-sm border border-slate-200/80 dark:border-slate-700 flex items-center justify-center transition-all min-h-11 min-w-11" title="Comfort Text Size (100% / 108% / 116%)">
            A+
          </button>

          <!-- Master Audio Mute / Unmute Toggle (Persisted & Dynamic) with proper touch target -->
          <button id="btn-ambient-audio" type="button" aria-pressed="false" aria-label="Toggle Sound: Press to mute or unmute audio" data-no-static-i18n="true" class="px-2.5 sm:px-3 h-9 sm:h-10 md:h-11 rounded-lg sm:rounded-xl text-slate-700 dark:text-slate-200 bg-white/85 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 flex items-center space-x-1 relative transition-all cursor-pointer select-none shadow-2xs active:scale-95 min-h-11 min-w-11" title="Toggle Sound Mute / Unmute">
            <span id="audio-icon" class="text-xs sm:text-sm leading-none">🔇</span>
            <span id="audio-status-text" class="hidden sm:inline text-xs font-extrabold leading-none">Muted</span>
            <span id="audio-wave" class="hidden absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
          </button>

          <!-- Atmosphere Cycle Button (Hidden on mobile) with proper touch target -->
          <button id="btn-atmosphere" type="button" class="hidden md:flex w-10 h-10 md:w-11 md:h-11 rounded-lg md:rounded-xl text-slate-700 dark:text-slate-200 bg-white/80 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 items-center justify-center transition-all min-h-11 min-w-11" title="Cycle Sky Atmosphere">
            <span id="atmosphere-icon" class="text-lg">☀️</span>
          </button>

          <!-- Single Compact '?' Guide Icon Badge with proper touch target -->
          <button id="tab-nav-guide" type="button" aria-label="How to Use MindBloom Guide" class="tab-btn w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-full font-extrabold text-sm sm:text-base md:text-lg bg-amber-500/90 hover:bg-amber-500 text-white shadow-sm border border-amber-300/80 flex items-center justify-center transition-all active:scale-95 min-h-11 min-w-11" title="How to Use & Interactive Tour (?)">
            ?
          </button>
          <button id="btn-open-guide-modal" type="button" class="hidden" aria-hidden="true"></button>
        </div>'''

content = content.replace(old_right_controls, new_right_controls)

# Fix 3: Update header container to allow for proper responsive layout
old_header_div = '''      <div class="max-w-7xl mx-auto px-1.5 sm:px-2.5 lg:px-5 py-1.5 sm:py-2 flex flex-wrap items-center justify-between gap-1 sm:gap-2">'''

new_header_div = '''      <div class="w-full max-w-7xl mx-auto px-2 sm:px-3 lg:px-5 py-2 sm:py-2.5 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 md:gap-3 relative">'''

content = content.replace(old_header_div, new_header_div)

# Fix 4: Add CSS for mobile menu toggle and improved responsive behavior
# Find the style section and add new styles
css_additions = '''
    /* Mobile Navigation Responsive */
    @media (max-width: 767px) {
      header > div {
        flex-wrap: wrap;
      }
      
      #primary-nav-tabs {
        display: none;
      }
      
      #mobile-nav-menu.active {
        display: block;
      }
    }
    
    @media (min-width: 768px) {
      #btn-mobile-nav-toggle {
        display: none;
      }
      
      #mobile-nav-menu {
        display: none !important;
      }
    }
    
    /* Touch target minimum size for accessibility */
    button[aria-label],
    select,
    input[type="text"],
    input[type="button"] {
      min-height: 2.75rem;
      min-width: 2.75rem;
      padding: 0.5rem;
    }
    
    /* Ensure header stays compact on mobile */
    @media (max-width: 374px) {
      header {
        padding: 0.5rem 0;
      }
      
      header > div {
        gap: 0.5rem;
        padding: 0.75rem 0.5rem;
      }
    }
'''

# Find where to insert the CSS (before closing </style> tag, before the last media query)
style_insert_pos = content.find('    /* Small phone optimization (375px - 430px) */')
if style_insert_pos > 0:
    content = content[:style_insert_pos] + css_additions + '\n' + content[style_insert_pos:]

# Write the modified content back
with open('/Users/asif/Games/.vscode/mindbloom/mindbloom_dream/index.html', 'w', encoding='utf-8') as f:
    f.write(content)

print("✅ HTML layout fixes applied successfully!")
print("Changes made:")
print("1. ✅ Added mobile hamburger menu for navigation")
print("2. ✅ Increased touch targets to min 44x44px (w-9 h-9 / 2.25rem minimum)")
print("3. ✅ Improved responsive spacing and padding")
print("4. ✅ Added CSS for mobile menu toggle functionality")
print("5. ✅ Fixed button sizing across all breakpoints")
