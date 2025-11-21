# 🚀 Multi-Brand MFE Testing Guide

## ✅ Build Status
All components built successfully:
- ✅ Shared module
- ✅ Benefits MFE
- ✅ Host
- ✅ Claims MFE

---

## 🧪 Testing Scenarios

### **Scenario 1: PBC Standalone Benefits MFE**

#### Steps:
1. **Start Benefits MFE:**
   ```bash
   cd benefits-mfe
   npm run dev
   ```

2. **Open Browser:**
   ```
   http://localhost:3001/?lob=pbc
   ```

#### Expected Results:
- ✅ **Blue theme** (PBC colors)
- ✅ **Header shows**: "PBC MFE App Authentication with Auth0"
- ✅ **Login redirects to**: `dev-premera.us.auth0.com`
- ✅ **After login**: Benefits page displays
- ✅ **Console shows**: `[Brand] Detected: pbc`
- ✅ **Console shows**: `[Auth0 Config] PBC: {...}`

#### What to Check:
- Browser console for brand detection logs
- Network tab for Auth0 requests (should go to dev-premera.us.auth0.com)
- URL callback redirect (should be localhost:3001/callback)

---

### **Scenario 2: Lifewise Standalone Benefits MFE**

#### Steps:
1. **Start Benefits MFE:**
   ```bash
   cd benefits-mfe
   npm run dev
   ```

2. **Open Browser:**
   ```
   http://localhost:3001/?lob=lifewise
   ```

#### Expected Results:
- ✅ **Red theme** (Lifewise colors)
- ✅ **Header shows**: "Lifewise MFE App Authentication with Auth0"
- ✅ **Login redirects to**: `dev-lifewisewa.us.auth0.com`
- ✅ **After login**: Benefits page displays
- ✅ **Console shows**: `[Brand] Detected: lifewise`
- ✅ **Console shows**: `[Auth0 Config] Lifewise: {...}`

#### What to Check:
- Different Auth0 domain in network requests
- Different theme colors (red vs blue)
- URL callback redirect (should be localhost:3001/callback with lifewise config)

---

### **Scenario 3: PBC Embedded Flow (Host + Benefits)**

#### Steps:
1. **Start Host:**
   ```bash
   cd host
   npm run dev
   ```

2. **Start Benefits MFE:**
   ```bash
   cd benefits-mfe
   npm run dev
   ```

3. **Open Browser:**
   ```
   http://localhost:3000/?lob=pbc
   ```

4. **Login** when prompted

5. **Navigate to Benefits:**
   - Click "Benefits" in navigation, or
   - Go to: `http://localhost:3000/benefits?lob=pbc`

#### Expected Results:
- ✅ **Blue theme throughout**
- ✅ **Host authenticates** with PBC Auth0
- ✅ **Benefits MFE loads** embedded
- ✅ **NO second login required** (silent auth works!)
- ✅ **Console shows**: `[host] Loading Benefits MFE for brand: pbc`
- ✅ **Console shows**: `[benefits-mfe] Resolved brand: pbc`
- ✅ **Console shows**: Benefits MFE mounted successfully

#### What to Check:
- Only ONE login (not two)
- Same Auth0 session shared between host and remote
- Benefits content displays without login prompt
- URL preserves `?lob=pbc` when navigating

---

### **Scenario 4: Lifewise Embedded Flow (Host + Benefits)**

#### Steps:
1. **Start Host:**
   ```bash
   cd host
   npm run dev
   ```

2. **Start Benefits MFE:**
   ```bash
   cd benefits-mfe
   npm run dev
   ```

3. **Open Browser:**
   ```
   http://localhost:3000/?lob=lifewise
   ```

4. **Login** when prompted (should see Lifewise Auth0)

5. **Navigate to Benefits:**
   - Click "Benefits" in navigation, or
   - Go to: `http://localhost:3000/benefits?lob=lifewise`

#### Expected Results:
- ✅ **Red theme throughout**
- ✅ **Host authenticates** with Lifewise Auth0 (`dev-lifewisewa.us.auth0.com`)
- ✅ **Benefits MFE loads** embedded
- ✅ **NO second login required** (silent auth works!)
- ✅ **Console shows**: `[host] Loading Benefits MFE for brand: lifewise`
- ✅ **Console shows**: `[benefits-mfe] Resolved brand: lifewise`

#### What to Check:
- Different Auth0 domain (dev-lifewisewa.us.auth0.com)
- Red theme (not blue)
- Silent auth works across host and remote
- URL preserves `?lob=lifewise`

---

### **Scenario 5: Brand Switching**

#### Steps:
1. **Start all apps** (host, benefits, claims)

2. **Login to PBC:**
   ```
   http://localhost:3000/?lob=pbc
   ```

3. **After logged in, switch to Lifewise:**
   ```
   http://localhost:3000/?lob=lifewise
   ```

#### Expected Results:
- ✅ **New login required** (different Auth0 tenant)
- ✅ **Theme changes** from blue to red
- ✅ **Different Auth0 login screen**
- ✅ **Console shows brand change**

#### What to Check:
- Cannot reuse PBC session for Lifewise (different Auth0 domains)
- Must login again with Lifewise credentials
- Theme and branding change correctly

---

### **Scenario 6: Navigation Preserves Brand**

#### Steps:
1. **Start host and MFEs**

2. **Open with brand:**
   ```
   http://localhost:3000/?lob=lifewise
   ```

3. **Login**

4. **Navigate around:**
   - Home → Benefits → Claims → Home

#### Expected Results:
- ✅ **URL always includes** `?lob=lifewise`
- ✅ **Theme stays red** throughout navigation
- ✅ **No brand switching**

#### What to Check:
- All navigation links preserve `?lob=` parameter
- Browser history shows `?lob=lifewise` on all pages
- Theme doesn't flicker or change

---

### **Scenario 7: Silent Auth Verification**

#### Steps:
1. **Login to PBC host:**
   ```
   http://localhost:3000/?lob=pbc
   ```

2. **Open Browser DevTools Console**

3. **Navigate to Benefits:**
   ```
   http://localhost:3000/benefits?lob=pbc
   ```

4. **Watch Console Logs**

#### Expected Results:
- ✅ **Console shows**: `[benefits-mfe] Mounting with options: {...}`
- ✅ **Console shows**: `[benefits-mfe] Resolved brand: pbc`
- ✅ **Console shows**: `[Auth0 Config] PBC: {...}`
- ✅ **Console shows**: Benefits mounted successfully
- ✅ **NO login redirect**
- ✅ **Benefits content displays immediately**

#### What to Check:
- `getAccessTokenSilently()` succeeds
- No redirect to Auth0 login page
- Token retrieved from existing session
- Benefits page renders without delay

---

## 🐛 Troubleshooting Guide

### Problem: Wrong Auth0 Login Screen

**Symptoms:**
- See PBC login when expecting Lifewise, or vice versa

**Check:**
1. URL has correct `?lob=` parameter
2. Console shows correct brand detection
3. Env variables set correctly in `.env` files

**Solution:**
```bash
# Verify env vars
cat benefits-mfe/.env | grep LIFEWISE
cat host/.env | grep LIFEWISE

# Restart dev servers
npm run dev
```

---

### Problem: Silent Auth Not Working

**Symptoms:**
- Login required twice (once in host, once in Benefits)

**Check:**
1. Host and Benefits using **same brand**
2. Both using **same Auth0 domain**
3. Cookies not blocked in browser

**Debug:**
```javascript
// In browser console
console.log('Host brand:', window.location.search);
// Navigate to Benefits
console.log('Benefits brand:', window.location.search);
// Should be the same!
```

**Solution:**
- Ensure `?lob=` parameter preserved in navigation
- Check browser cookies for Auth0 session
- Clear cookies and try again

---

### Problem: Theme Not Changing

**Symptoms:**
- Always blue, never red

**Check:**
1. `BrandThemeProvider` receiving correct brand
2. Theme definition includes both brands

**Debug:**
```javascript
// In BrandThemeProvider.tsx
console.log('Current brand:', currentBrand);
console.log('Theme:', theme);
```

**Solution:**
- Verify `lob` parameter in URL
- Check BrandThemeProvider props
- Restart dev servers

---

### Problem: "Cannot find module 'shared/index'"

**Symptoms:**
- Build or dev fails with import errors

**Check:**
1. Shared module built successfully
2. Imports use relative paths (`../../shared/src/index`)

**Solution:**
```bash
# Rebuild shared
cd shared
npm run build

# Rebuild other apps
cd ../benefits-mfe
npm run build
```

---

## 📊 Success Criteria Checklist

### PBC Flow:
- [ ] Standalone Benefits works with `?lob=pbc`
- [ ] Blue theme displays
- [ ] PBC Auth0 login works
- [ ] Host embeds Benefits with PBC brand
- [ ] Silent auth works (no double login)

### Lifewise Flow:
- [ ] Standalone Benefits works with `?lob=lifewise`
- [ ] Red theme displays
- [ ] Lifewise Auth0 login works
- [ ] Host embeds Benefits with Lifewise brand
- [ ] Silent auth works (no double login)

### Brand Switching:
- [ ] Can switch from PBC to Lifewise
- [ ] Requires new login
- [ ] Theme changes correctly
- [ ] URL parameter preserved

### Navigation:
- [ ] `?lob=` parameter preserved in all links
- [ ] Theme consistent across pages
- [ ] No brand flickering

---

## 🎯 Quick Start Testing Commands

### Terminal 1 - Host:
```bash
cd host
npm run dev
```

### Terminal 2 - Benefits:
```bash
cd benefits-mfe
npm run dev
```

### Terminal 3 - Claims (optional):
```bash
cd claims-mfe
npm run dev
```

### Browser Testing:
```bash
# PBC Flow
http://localhost:3000/?lob=pbc
http://localhost:3001/?lob=pbc

# Lifewise Flow
http://localhost:3000/?lob=lifewise
http://localhost:3001/?lob=lifewise
```

---

## 📝 Test Results Template

```
Test Date: ___________
Tester: ___________

[ ] Scenario 1: PBC Standalone - PASS / FAIL
    Notes: _______________________________

[ ] Scenario 2: Lifewise Standalone - PASS / FAIL
    Notes: _______________________________

[ ] Scenario 3: PBC Embedded - PASS / FAIL
    Notes: _______________________________

[ ] Scenario 4: Lifewise Embedded - PASS / FAIL
    Notes: _______________________________

[ ] Scenario 5: Brand Switching - PASS / FAIL
    Notes: _______________________________

[ ] Scenario 6: Navigation - PASS / FAIL
    Notes: _______________________________

[ ] Scenario 7: Silent Auth - PASS / FAIL
    Notes: _______________________________
```

---

## 🔍 Browser Console Commands for Debugging

```javascript
// Check current brand
new URLSearchParams(window.location.search).get('lob');

// Check Auth0 session
localStorage.getItem('@@auth0spa@@::CUHUgdd8Dzz2rFX17fqbysaaVMMFAEKB::https://dev-premera.us.auth0.com/api/v2/::openid profile email offline_access');

// Force brand detection
console.log('[Brand Detection]', window.location.search);
```

---

## ✅ Final Verification

After all tests pass, verify:

1. **Code Quality:**
   - [ ] No console errors
   - [ ] No build warnings
   - [ ] TypeScript compiles clean

2. **Security:**
   - [ ] No tokens in URL
   - [ ] No tokens in console logs
   - [ ] Only `lob` passed between apps

3. **Performance:**
   - [ ] MFE loads quickly
   - [ ] No unnecessary re-renders
   - [ ] Silent auth fast

4. **Documentation:**
   - [ ] README updated
   - [ ] Env vars documented
   - [ ] Testing guide complete

---

## 🎉 Success!

If all scenarios pass, your multi-brand MFE architecture is working correctly!

**What's Working:**
- ✅ Brand detection from URL
- ✅ Dynamic Auth0 configuration
- ✅ Silent authentication
- ✅ Theme switching
- ✅ Standalone and embedded modes
- ✅ Secure token handling

**Ready for:**
- Production deployment
- Additional brands
- More MFEs
- Advanced features

---

## 📞 Need Help?

If any test fails:
1. Check console logs
2. Review troubleshooting guide
3. Verify env variables
4. Restart dev servers
5. Clear browser cache/cookies

Good luck! 🚀
