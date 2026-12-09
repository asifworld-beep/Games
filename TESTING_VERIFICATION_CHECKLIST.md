# MindBloom Game - Testing Verification Checklist

**Last Updated:** 2026-12-08  
**Status:** Ready for QA Testing  

---

## 🎯 CRITICAL FIXES TO VERIFY

### ✅ FIX #1: Mobile Header Safe-Area Inset

**Test on:** iPhone SE (Simulator)
- [ ] Launch game on iPhone SE (375x667)
- [ ] Verify "MindBloom" logo is fully visible (not cut off at top)
- [ ] Check status badges below logo are visible
- [ ] Verify header has padding space for notch area
- [ ] Expected: ~12px padding between notch and content

**Test on:** iPhone 16 (Simulator)
- [ ] Launch game on iPhone 16 (390x844)
- [ ] Verify "MindBloom" text not clipped by dynamic island
- [ ] User avatar pill ("Asif's Sanctuary") fully visible
- [ ] Status badges (vitality, streak, level) all visible

**Desktop verification:**
- [ ] Open in Chrome DevTools, toggle device toolbar
- [ ] Test at 320px, 375px, 390px widths
- [ ] Verify no visual changes on desktop (safe-area fallback applies)

---

### ✅ FIX #2: Responsive Garden Canvas Height

**Test on:** iPhone 16 (Simulator) - Vertical
- [ ] Launch and navigate to Living Garden tab
- [ ] Verify canvas fills most of screen (not 60% black void)
- [ ] Expected: Canvas takes ~calc(100dvh - 260px) = ~584px on 844px viewport
- [ ] Scroll down: "Plant Thought" button should be accessible
- [ ] No excessive white space below canvas

**Test on:** iPad (Simulator) - Landscape
- [ ] Rotate iPad to landscape (1024x768)
- [ ] Verify canvas expands to fill available height
- [ ] Garden toolbar stays visible at top
- [ ] Bottom dock (5 orbs) stays visible at bottom

**Test on:** Android 430px (Chrome DevTools)
- [ ] Set viewport to 430x932 (Galaxy S20)
- [ ] Canvas should calculate: 100dvh - 280px ≈ 652px
- [ ] Garden canvas prominent, not minimal
- [ ] All interactions (canvas click, buttons) functional

**Orientation Change:**
- [ ] Start in portrait on mobile
- [ ] Rotate to landscape
- [ ] Canvas height should immediately recalculate
- [ ] No jarring layout shift
- [ ] Expected: smooth resize, no flashing

**Window Resize (Desktop):**
- [ ] Open on desktop at 800x600
- [ ] Resize browser window to 400x700
- [ ] Canvas height updates dynamically
- [ ] Resize back to 1200x800
- [ ] Canvas height increases again smoothly

---

### ✅ FIX #3: Floating Chat Button Position

**Test on:** iPhone 16 (Mobile < 768px)
- [ ] Launch game
- [ ] Look for floating "AI Chat" button on mobile
- [ ] Expected: **Button SHOULD NOT be visible** (hidden by CSS)
- [ ] Verify no overlapping elements on dock
- [ ] Dock items (5 orbs) all clickable with no obstruction

**Test on:** iPad (Desktop > 768px)
- [ ] Rotate iPad to landscape (1024px width)
- [ ] Floating "AI Chat" button should appear (bottom-right)
- [ ] Expected: Button positioned at `bottom: calc(100px + 24px)` = 124px from bottom
- [ ] Dock positioned at `bottom: 20px` with `z-index: 40`
- [ ] Button at `z-index: 35` (should be BELOW dock, not on top)
- [ ] No overlap with 5th orb (purple orb for stats)

**Test on:** Desktop 1200px
- [ ] Floating button visible in bottom-right corner
- [ ] Button positioned well above the dock
- [ ] Clicking button opens AI Chat panel
- [ ] Dock items still fully clickable

---

### ✅ FIX #4: Toolbar Button Sizing

**Test on:** Desktop 1024px
- [ ] Navigate to Living Garden view
- [ ] Look at top-right toolbar (5 buttons)
  1. 🌦️ Weather button
  2. 🛠️ Tools & Seed button
  3. ☁️ Pop Stress Clouds button
  4. 🎧 Audio Studio button
  5. ? Guide button

**Verify button sizing:**
- [ ] All 5 buttons: **exactly 40px height** (not 36px, not 44px)
- [ ] All 5 buttons: same padding (8px 14px)
- [ ] All 5 buttons: icon + text visible and aligned
- [ ] Audio Studio: Text "Audio Studio" should **NOT be visible at 1024px**
- [ ] Only icon 🎧 showing on 1024px
- [ ] At 1280px+: "Audio Studio" text becomes visible

**Test at 768px (Tablet):**
- [ ] Buttons scale down: `height: 36px`, `font-size: 11px`
- [ ] All buttons still aligned and clickable
- [ ] No text cutoff or wrapping

**Test at 480px (Mobile):**
- [ ] Toolbar may hide or become horizontal scrollable
- [ ] Buttons maintain clickability
- [ ] Font size: 11px (small but readable)

---

### ✅ FIX #5: Sanctuary Card Overflow

**Test on:** iPad (768x1024) - Portrait
- [ ] Tap "Plant Thought" button to open modal
- [ ] Scroll down in the hero card
- [ ] Expected: Time-of-day icons (🕒 🌅 ☀️ 🌇 🌙) all visible
- [ ] "Plant Thought" button at bottom **always accessible**
- [ ] Card max-height: `60vh` on tablet = 614px (scrollable)
- [ ] Smooth scroll with momentum (iOS `-webkit-overflow-scrolling: touch`)

**Test on:** iPad (1024x768) - Landscape
- [ ] Same test but horizontal
- [ ] Card max-height: `70vh` on larger screen
- [ ] All content still accessible via scroll

**Test on:** Mobile 375px
- [ ] Hero card max-height: `60vh` on mobile
- [ ] Time-of-day icons visible or scrollable to
- [ ] Save name button always reachable

**Test RTL Language (Urdu):**
- [ ] Switch to Urdu (ur) language
- [ ] Card layout should adapt for RTL
- [ ] Scroll direction correct for RTL text
- [ ] Button positioning not reversed unexpectedly

---

### ✅ FIX #6: AI Chat Message Echo Prevention

**Test on:** Any device (Chat functionality)

**Test Message 1 - Simple Greeting:**
- [ ] Switch to AI Chat tab
- [ ] Select "Raju Chaiwala" persona
- [ ] Type: `Hello`
- [ ] Expected reply: **NOT** "Hello" (not echoing)
- [ ] Expected: Personalized chai-vendor greeting
- [ ] Example: "☕ Yo! Fresh ginger-cardamom chai pouring right now! How's your day?"

**Test Message 2 - Math Calculation:**
- [ ] Type: `2+2`
- [ ] Expected: **NOT** "2+2"
- [ ] Expected: "🧮 Quick brain math: 2 + 2 = 4!"

**Test Message 3 - Name Setting:**
- [ ] Type: `My name is Priya`
- [ ] Expected: **NOT** "My name is Priya"
- [ ] Expected: "🌟 Awesome to meet you, Priya! I've updated your sanctuary nickname everywhere! Tell me, Priya, what's on your mind right now?"
- [ ] Verify nickname changes everywhere in UI

**Test Message 4 - Open Reflection:**
- [ ] Switch to "Dadi Maa" persona
- [ ] Type: `I'm feeling anxious about exams`
- [ ] Expected: Grandmotherly compassionate response
- [ ] **NOT** echoing the anxiety message
- [ ] Example: "👵💛 Be kind to yourself, your name. Just as a seed takes time to sprout, you don't have to solve everything in one hour..."

**Test Message 5 - Language Localization:**
- [ ] Switch language to Hindi (hi)
- [ ] Type (in English): `hello`
- [ ] Expected: Greeting in Hindi from Raju
- [ ] Switch to Bhojpuri (bho)
- [ ] Send same message
- [ ] Expected: Reply in Bhojpuri, not English echo

**Test Message 6 - Cross-Persona Consistency:**
- [ ] Test same input ("What's up?") with 3 different personas
- [ ] Raju should reply as chai vendor
- [ ] Dadi should reply as grandmother
- [ ] Munna should reply aggressively
- [ ] None should echo the message

---

### ✅ FIX #7: i18n Translation Coverage (Language Testing)

**English (en):**
- [ ] All UI labels visible
- [ ] All button text readable
- [ ] No untranslated placeholders like `[KEY_NOT_FOUND]`

**Hindi (hi):**
- [ ] Garden tab label in Hindi
- [ ] Chat persona names in Hindi
- [ ] Weather modes in Hindi (🌧️ मानसून)
- [ ] No line-breaking issues in long text

**Bhojpuri (bho):**
- [ ] Unique characters render correctly
- [ ] Raju persona replies in Bhojpuri
- [ ] No encoding issues (should show: "बरखा", not "????")

**Urdu (ur):**
- [ ] Text aligns RIGHT-TO-LEFT
- [ ] Header layout adapts for RTL
- [ ] "الأردو" should display correctly
- [ ] Tab buttons position correctly in RTL

**Gujarati (gu), Bengali (bn), Odia (or), Telugu (te), Tamil (ta), Malayalam (ml), Marathi (mr):**
- [ ] Language selector shows each option
- [ ] Switching language updates all visible text
- [ ] No fallback to English for any UI element
- [ ] Special characters in AI replies render correctly

**Hinglish (hing):**
- [ ] Mixed English-Hindi text displays correctly
- [ ] Example: "Namaste ${nick}! Main ${getLocalizedPersonaName} hoon."
- [ ] Toggles between hi/en based on language

---

### ✅ FIX #8: Weather-Reactive Plant Visuals

**Test on:** Any device (Desktop preferred for visual inspection)

**Weather Mode: Monsoon** 🌧️
- [ ] Click "Monsoon" button in Weather popover
- [ ] Canvas filter applies: `brightness(0.9) saturate(1.1)`
- [ ] Garden appears **darker, wetter**
- [ ] Colors more saturated (greens more vivid)
- [ ] Expected feel: Rain-soaked garden

**Weather Mode: Spring** 🌺
- [ ] Click "Spring" button
- [ ] Canvas filter: `brightness(1.1) saturate(1.3) hue-rotate(-10deg)`
- [ ] Garden appears **brighter, more colorful**
- [ ] Colors shift slightly greener
- [ ] Expected feel: Blossoms everywhere

**Weather Mode: Summer** ☀️
- [ ] Click "Summer" button
- [ ] Canvas filter: `brightness(1.2) saturate(1.2) hue-rotate(5deg)`
- [ ] Garden appears **golden, sun-drenched**
- [ ] Very saturated, warm-toned
- [ ] Expected feel: Hot, dry sunshine

**Weather Mode: Winter** ❄️
- [ ] Click "Winter" button
- [ ] Canvas filter: `brightness(1.0) saturate(0.8) hue-rotate(10deg)`
- [ ] Garden appears **cool-toned, muted colors**
- [ ] Desaturated (less vivid)
- [ ] Expected feel: Crisp, cool air

**Weather Mode: Night** 🌌
- [ ] Click "Night" button
- [ ] Canvas filter: `brightness(0.4) contrast(1.1)`
- [ ] Garden appears **very dark, starlit**
- [ ] High contrast to see details in darkness
- [ ] Expected feel: Twilight/starry night

**Weather Mode: Humidity** 💧
- [ ] Click "Humid" button
- [ ] Canvas filter: `brightness(0.95) saturate(0.9) blur(0.5px)`
- [ ] Garden appears **slightly blurred, hazy**
- [ ] Slight blur simulates moisture in air
- [ ] Expected feel: Muggy, misty

**Weather Transition Smoothness:**
- [ ] Click between Monsoon → Spring → Summer
- [ ] Transitions should be instant (no animation lag)
- [ ] No visual flickering
- [ ] No performance drops or frame stuttering

**Visual Persistence:**
- [ ] Switch to Weather -> select "Winter"
- [ ] Navigate to Reflect & Reframe tab
- [ ] Come back to Living Garden tab
- [ ] Winter filter should still be applied (persisted)

---

## 🧪 BROWSER & DEVICE COMPATIBILITY

| Device | Viewport | Test Status | Notes |
|--------|----------|-------------|-------|
| iPhone SE | 375x667 | [ ] | Test header safe-area |
| iPhone 16 | 390x844 | [ ] | Test dynamic island |
| iPhone 14 Pro | 393x852 | [ ] | Standard iPhone test |
| Android Phone | 412x915 | [ ] | Test responsive canvas |
| Galaxy S20 | 360x800 | [ ] | Test toolbar on small screen |
| iPad Mini | 768x1024 | [ ] | Test card overflow |
| iPad Pro | 1024x1366 | [ ] | Test desktop layout |
| Desktop | 1280x720 | [ ] | Test floating button |
| Desktop | 1920x1080 | [ ] | Test full-width layout |

---

## 🌐 BROWSER COMPATIBILITY

- [ ] Chrome/Chromium (desktop & mobile)
- [ ] Firefox (desktop)
- [ ] Safari (desktop & iOS)
- [ ] Edge (desktop)
- [ ] Samsung Internet (Android)

---

## 📋 PERFORMANCE CHECKS

**Canvas Height Calculation:**
- [ ] On resize: should update instantly (<50ms)
- [ ] No memory leaks: resize listener fires but cleans up
- [ ] Multiple listeners don't stack (only one resize handler active)

**Weather Filter Application:**
- [ ] Clicking weather buttons: smooth, no lag
- [ ] CSS filter performance: 60fps on canvas
- [ ] No GPU stuttering on mobile

**Chat Generation:**
- [ ] Message reply: within 1 second
- [ ] No blocking on main thread
- [ ] Multiple messages queued correctly

---

## 🚨 REGRESSION CHECKS

**Existing Features Still Work:**
- [ ] Garden canvas painting still renders
- [ ] Interactive buttons (orbs) still clickable
- [ ] AI Chat still sends/receives messages
- [ ] Persist data (names, settings) still loads
- [ ] Mobile menu toggle still works
- [ ] Language switching still works
- [ ] Dark/light mode toggle still works
- [ ] XP calculation still works

---

## 📸 SCREENSHOTS TO CAPTURE

For documentation:
1. iPhone SE (375px) - Header showing full "MindBloom"
2. iPhone 16 (390px) - Safe-area padding visible
3. iPad (768px) - Sanctuary card with scrollable content
4. Desktop (1024px+) - Floating chat button above dock
5. All 6 weather modes side-by-side showing filter effects

---

## ✅ SIGN-OFF

**QA Tester:** _______________  
**Date:** _______________  
**Status:** ✅ All Tests Passed / ⚠️ Issues Found (describe below)

**Issues Found (if any):**
```
1. 
2. 
3. 
```

**Notes:**
```

```

---

**When all tests pass:** Deployment ready! 🎉

