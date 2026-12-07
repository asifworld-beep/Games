#!/usr/bin/env python3
"""
Add critical overflow prevention CSS to ensure zero horizontal overflow
"""

import re

# Read the HTML file
with open('/Users/asif/Games/.vscode/mindbloom/mindbloom_dream/index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# CSS fixes to prevent overflow
overflow_prevention_css = '''
    /* === CRITICAL: PREVENT ALL HORIZONTAL OVERFLOW === */
    html, body {
      overflow-x: hidden;
      max-width: 100vw;
      width: 100%;
    }
    
    /* Ensure all major containers respect viewport width */
    main,
    header,
    section,
    .sanctuary-3d-stage,
    .modal-backdrop,
    .popover,
    #more-nav-drawer,
    #mobile-nav-menu {
      max-width: 100vw;
      width: 100%;
      box-sizing: border-box;
      overflow-x: hidden;
    }
    
    /* Modals and popovers must be constrained */
    [role="dialog"],
    .modal,
    .popover-content,
    .dropdown-menu {
      max-width: calc(100vw - 2rem);
      max-width: calc(100vw - 2rem);
      position: fixed;
      left: 50%;
      transform: translateX(-50%);
    }
    
    /* Button groups must wrap properly on mobile */
    .flex-wrap {
      flex-wrap: wrap;
    }
    
    /* Ensure text doesn't overflow in containers */
    span, button, div {
      word-break: break-word;
      overflow-wrap: break-word;
    }
    
    /* Mobile-specific overflow fixes */
    @media (max-width: 430px) {
      main {
        padding-left: 0.75rem;
        padding-right: 0.75rem;
      }
      
      header > div {
        padding-left: 0.75rem;
        padding-right: 0.75rem;
      }
      
      .sanctuary-3d-stage {
        margin-left: -0.75rem;
        margin-right: -0.75rem;
        width: calc(100vw);
        max-width: 100vw;
      }
    }
'''

# Find where to insert this CSS - look for the last @media query or end of <style> tag
style_end = content.rfind('</style>')
if style_end > 0:
    # Insert before closing </style>
    content = content[:style_end] + '\n' + overflow_prevention_css + '\n    ' + content[style_end:]

# Write back
with open('/Users/asif/Games/.vscode/mindbloom/mindbloom_dream/index.html', 'w', encoding='utf-8') as f:
    f.write(content)

print("✅ Overflow prevention CSS added successfully!")
print("   - Set overflow-x: hidden on html/body")
print("   - Constrained all major containers to 100vw")
print("   - Modal/popover positioning fixes")
print("   - Mobile-specific viewport adjustment")
