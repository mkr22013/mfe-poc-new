import { r as reactExports, R as React } from './index-eHQvGK5d.js';
import { r as reactDomExports } from './index-CIuMRDrf.js';

true&&(function polyfill() {
  const relList = document.createElement("link").relList;
  if (relList && relList.supports && relList.supports("modulepreload")) {
    return;
  }
  for (const link of document.querySelectorAll('link[rel="modulepreload"]')) {
    processPreload(link);
  }
  new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type !== "childList") {
        continue;
      }
      for (const node of mutation.addedNodes) {
        if (node.tagName === "LINK" && node.rel === "modulepreload")
          processPreload(node);
      }
    }
  }).observe(document, { childList: true, subtree: true });
  function getFetchOpts(link) {
    const fetchOpts = {};
    if (link.integrity) fetchOpts.integrity = link.integrity;
    if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
    if (link.crossOrigin === "use-credentials")
      fetchOpts.credentials = "include";
    else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
    else fetchOpts.credentials = "same-origin";
    return fetchOpts;
  }
  function processPreload(link) {
    if (link.ep)
      return;
    link.ep = true;
    const fetchOpts = getFetchOpts(link);
    fetch(link.href, fetchOpts);
  }
}());

const buildIdentifier = "[0-9A-Za-z-]+";
const build = `(?:\\+(${buildIdentifier}(?:\\.${buildIdentifier})*))`;
const numericIdentifier = "0|[1-9]\\d*";
const numericIdentifierLoose = "[0-9]+";
const nonNumericIdentifier = "\\d*[a-zA-Z-][a-zA-Z0-9-]*";
const preReleaseIdentifierLoose = `(?:${numericIdentifierLoose}|${nonNumericIdentifier})`;
const preReleaseLoose = `(?:-?(${preReleaseIdentifierLoose}(?:\\.${preReleaseIdentifierLoose})*))`;
const preReleaseIdentifier = `(?:${numericIdentifier}|${nonNumericIdentifier})`;
const preRelease = `(?:-(${preReleaseIdentifier}(?:\\.${preReleaseIdentifier})*))`;
const xRangeIdentifier = `${numericIdentifier}|x|X|\\*`;
const xRangePlain = `[v=\\s]*(${xRangeIdentifier})(?:\\.(${xRangeIdentifier})(?:\\.(${xRangeIdentifier})(?:${preRelease})?${build}?)?)?`;
const hyphenRange = `^\\s*(${xRangePlain})\\s+-\\s+(${xRangePlain})\\s*$`;
const mainVersionLoose = `(${numericIdentifierLoose})\\.(${numericIdentifierLoose})\\.(${numericIdentifierLoose})`;
const loosePlain = `[v=\\s]*${mainVersionLoose}${preReleaseLoose}?${build}?`;
const gtlt = "((?:<|>)?=?)";
const comparatorTrim = `(\\s*)${gtlt}\\s*(${loosePlain}|${xRangePlain})`;
const loneTilde = "(?:~>?)";
const tildeTrim = `(\\s*)${loneTilde}\\s+`;
const loneCaret = "(?:\\^)";
const caretTrim = `(\\s*)${loneCaret}\\s+`;
const star = "(<|>)?=?\\s*\\*";
const caret = `^${loneCaret}${xRangePlain}$`;
const mainVersion = `(${numericIdentifier})\\.(${numericIdentifier})\\.(${numericIdentifier})`;
const fullPlain = `v?${mainVersion}${preRelease}?${build}?`;
const tilde = `^${loneTilde}${xRangePlain}$`;
const xRange = `^${gtlt}\\s*${xRangePlain}$`;
const comparator = `^${gtlt}\\s*(${fullPlain})$|^$`;
const gte0 = "^\\s*>=\\s*0.0.0\\s*$";
function parseRegex(source) {
  return new RegExp(source);
}
function isXVersion(version) {
  return !version || version.toLowerCase() === "x" || version === "*";
}
function pipe(...fns) {
  return (x) => {
    return fns.reduce((v, f) => f(v), x);
  };
}
function extractComparator(comparatorString) {
  return comparatorString.match(parseRegex(comparator));
}
function combineVersion(major, minor, patch, preRelease2) {
  const mainVersion2 = `${major}.${minor}.${patch}`;
  if (preRelease2) {
    return `${mainVersion2}-${preRelease2}`;
  }
  return mainVersion2;
}
function parseHyphen(range) {
  return range.replace(
    parseRegex(hyphenRange),
    (_range, from, fromMajor, fromMinor, fromPatch, _fromPreRelease, _fromBuild, to, toMajor, toMinor, toPatch, toPreRelease) => {
      if (isXVersion(fromMajor)) {
        from = "";
      } else if (isXVersion(fromMinor)) {
        from = `>=${fromMajor}.0.0`;
      } else if (isXVersion(fromPatch)) {
        from = `>=${fromMajor}.${fromMinor}.0`;
      } else {
        from = `>=${from}`;
      }
      if (isXVersion(toMajor)) {
        to = "";
      } else if (isXVersion(toMinor)) {
        to = `<${+toMajor + 1}.0.0-0`;
      } else if (isXVersion(toPatch)) {
        to = `<${toMajor}.${+toMinor + 1}.0-0`;
      } else if (toPreRelease) {
        to = `<=${toMajor}.${toMinor}.${toPatch}-${toPreRelease}`;
      } else {
        to = `<=${to}`;
      }
      return `${from} ${to}`.trim();
    }
  );
}
function parseComparatorTrim(range) {
  return range.replace(parseRegex(comparatorTrim), "$1$2$3");
}
function parseTildeTrim(range) {
  return range.replace(parseRegex(tildeTrim), "$1~");
}
function parseCaretTrim(range) {
  return range.replace(parseRegex(caretTrim), "$1^");
}
function parseCarets(range) {
  return range.trim().split(/\s+/).map((rangeVersion) => {
    return rangeVersion.replace(
      parseRegex(caret),
      (_, major, minor, patch, preRelease2) => {
        if (isXVersion(major)) {
          return "";
        } else if (isXVersion(minor)) {
          return `>=${major}.0.0 <${+major + 1}.0.0-0`;
        } else if (isXVersion(patch)) {
          if (major === "0") {
            return `>=${major}.${minor}.0 <${major}.${+minor + 1}.0-0`;
          } else {
            return `>=${major}.${minor}.0 <${+major + 1}.0.0-0`;
          }
        } else if (preRelease2) {
          if (major === "0") {
            if (minor === "0") {
              return `>=${major}.${minor}.${patch}-${preRelease2} <${major}.${minor}.${+patch + 1}-0`;
            } else {
              return `>=${major}.${minor}.${patch}-${preRelease2} <${major}.${+minor + 1}.0-0`;
            }
          } else {
            return `>=${major}.${minor}.${patch}-${preRelease2} <${+major + 1}.0.0-0`;
          }
        } else {
          if (major === "0") {
            if (minor === "0") {
              return `>=${major}.${minor}.${patch} <${major}.${minor}.${+patch + 1}-0`;
            } else {
              return `>=${major}.${minor}.${patch} <${major}.${+minor + 1}.0-0`;
            }
          }
          return `>=${major}.${minor}.${patch} <${+major + 1}.0.0-0`;
        }
      }
    );
  }).join(" ");
}
function parseTildes(range) {
  return range.trim().split(/\s+/).map((rangeVersion) => {
    return rangeVersion.replace(
      parseRegex(tilde),
      (_, major, minor, patch, preRelease2) => {
        if (isXVersion(major)) {
          return "";
        } else if (isXVersion(minor)) {
          return `>=${major}.0.0 <${+major + 1}.0.0-0`;
        } else if (isXVersion(patch)) {
          return `>=${major}.${minor}.0 <${major}.${+minor + 1}.0-0`;
        } else if (preRelease2) {
          return `>=${major}.${minor}.${patch}-${preRelease2} <${major}.${+minor + 1}.0-0`;
        }
        return `>=${major}.${minor}.${patch} <${major}.${+minor + 1}.0-0`;
      }
    );
  }).join(" ");
}
function parseXRanges(range) {
  return range.split(/\s+/).map((rangeVersion) => {
    return rangeVersion.trim().replace(
      parseRegex(xRange),
      (ret, gtlt2, major, minor, patch, preRelease2) => {
        const isXMajor = isXVersion(major);
        const isXMinor = isXMajor || isXVersion(minor);
        const isXPatch = isXMinor || isXVersion(patch);
        if (gtlt2 === "=" && isXPatch) {
          gtlt2 = "";
        }
        preRelease2 = "";
        if (isXMajor) {
          if (gtlt2 === ">" || gtlt2 === "<") {
            return "<0.0.0-0";
          } else {
            return "*";
          }
        } else if (gtlt2 && isXPatch) {
          if (isXMinor) {
            minor = 0;
          }
          patch = 0;
          if (gtlt2 === ">") {
            gtlt2 = ">=";
            if (isXMinor) {
              major = +major + 1;
              minor = 0;
              patch = 0;
            } else {
              minor = +minor + 1;
              patch = 0;
            }
          } else if (gtlt2 === "<=") {
            gtlt2 = "<";
            if (isXMinor) {
              major = +major + 1;
            } else {
              minor = +minor + 1;
            }
          }
          if (gtlt2 === "<") {
            preRelease2 = "-0";
          }
          return `${gtlt2 + major}.${minor}.${patch}${preRelease2}`;
        } else if (isXMinor) {
          return `>=${major}.0.0${preRelease2} <${+major + 1}.0.0-0`;
        } else if (isXPatch) {
          return `>=${major}.${minor}.0${preRelease2} <${major}.${+minor + 1}.0-0`;
        }
        return ret;
      }
    );
  }).join(" ");
}
function parseStar(range) {
  return range.trim().replace(parseRegex(star), "");
}
function parseGTE0(comparatorString) {
  return comparatorString.trim().replace(parseRegex(gte0), "");
}
function compareAtom(rangeAtom, versionAtom) {
  rangeAtom = +rangeAtom || rangeAtom;
  versionAtom = +versionAtom || versionAtom;
  if (rangeAtom > versionAtom) {
    return 1;
  }
  if (rangeAtom === versionAtom) {
    return 0;
  }
  return -1;
}
function comparePreRelease(rangeAtom, versionAtom) {
  const { preRelease: rangePreRelease } = rangeAtom;
  const { preRelease: versionPreRelease } = versionAtom;
  if (rangePreRelease === void 0 && !!versionPreRelease) {
    return 1;
  }
  if (!!rangePreRelease && versionPreRelease === void 0) {
    return -1;
  }
  if (rangePreRelease === void 0 && versionPreRelease === void 0) {
    return 0;
  }
  for (let i = 0, n = rangePreRelease.length; i <= n; i++) {
    const rangeElement = rangePreRelease[i];
    const versionElement = versionPreRelease[i];
    if (rangeElement === versionElement) {
      continue;
    }
    if (rangeElement === void 0 && versionElement === void 0) {
      return 0;
    }
    if (!rangeElement) {
      return 1;
    }
    if (!versionElement) {
      return -1;
    }
    return compareAtom(rangeElement, versionElement);
  }
  return 0;
}
function compareVersion(rangeAtom, versionAtom) {
  return compareAtom(rangeAtom.major, versionAtom.major) || compareAtom(rangeAtom.minor, versionAtom.minor) || compareAtom(rangeAtom.patch, versionAtom.patch) || comparePreRelease(rangeAtom, versionAtom);
}
function eq(rangeAtom, versionAtom) {
  return rangeAtom.version === versionAtom.version;
}
function compare(rangeAtom, versionAtom) {
  switch (rangeAtom.operator) {
    case "":
    case "=":
      return eq(rangeAtom, versionAtom);
    case ">":
      return compareVersion(rangeAtom, versionAtom) < 0;
    case ">=":
      return eq(rangeAtom, versionAtom) || compareVersion(rangeAtom, versionAtom) < 0;
    case "<":
      return compareVersion(rangeAtom, versionAtom) > 0;
    case "<=":
      return eq(rangeAtom, versionAtom) || compareVersion(rangeAtom, versionAtom) > 0;
    case void 0: {
      return true;
    }
    default:
      return false;
  }
}
function parseComparatorString(range) {
  return pipe(
    parseCarets,
    parseTildes,
    parseXRanges,
    parseStar
  )(range);
}
function parseRange(range) {
  return pipe(
    parseHyphen,
    parseComparatorTrim,
    parseTildeTrim,
    parseCaretTrim
  )(range.trim()).split(/\s+/).join(" ");
}
function satisfy(version, range) {
  if (!version) {
    return false;
  }
  const parsedRange = parseRange(range);
  const parsedComparator = parsedRange.split(" ").map((rangeVersion) => parseComparatorString(rangeVersion)).join(" ");
  const comparators = parsedComparator.split(/\s+/).map((comparator2) => parseGTE0(comparator2));
  const extractedVersion = extractComparator(version);
  if (!extractedVersion) {
    return false;
  }
  const [
    ,
    versionOperator,
    ,
    versionMajor,
    versionMinor,
    versionPatch,
    versionPreRelease
  ] = extractedVersion;
  const versionAtom = {
    version: combineVersion(
      versionMajor,
      versionMinor,
      versionPatch,
      versionPreRelease
    ),
    major: versionMajor,
    minor: versionMinor,
    patch: versionPatch,
    preRelease: versionPreRelease == null ? void 0 : versionPreRelease.split(".")
  };
  for (const comparator2 of comparators) {
    const extractedComparator = extractComparator(comparator2);
    if (!extractedComparator) {
      return false;
    }
    const [
      ,
      rangeOperator,
      ,
      rangeMajor,
      rangeMinor,
      rangePatch,
      rangePreRelease
    ] = extractedComparator;
    const rangeAtom = {
      operator: rangeOperator,
      version: combineVersion(
        rangeMajor,
        rangeMinor,
        rangePatch,
        rangePreRelease
      ),
      major: rangeMajor,
      minor: rangeMinor,
      patch: rangePatch,
      preRelease: rangePreRelease == null ? void 0 : rangePreRelease.split(".")
    };
    if (!compare(rangeAtom, versionAtom)) {
      return false;
    }
  }
  return true;
}

const currentImports$1 = {};

// eslint-disable-next-line no-undef
const moduleMap = {'react-router-dom':{get:()=>()=>__federation_import$1(new URL('__federation_shared_react-router-dom-DwhFmbJv.js', import.meta.url).href),import:true,requiredVersion:'6.22.0'},'@auth0/auth0-react':{get:()=>()=>__federation_import$1(new URL('__federation_shared_@auth0/auth0-react-DWppJAvE.js', import.meta.url).href),import:true,requiredVersion:'2.2.4'}};
const moduleCache = Object.create(null);
async function importShared(name, shareScope = 'default') {
  return moduleCache[name]
    ? new Promise((r) => r(moduleCache[name]))
    : (await getSharedFromRuntime(name, shareScope)) || getSharedFromLocal(name)
}
// eslint-disable-next-line
async function __federation_import$1(name) {
  currentImports$1[name] ??= import(name);
  return currentImports$1[name]
}
async function getSharedFromRuntime(name, shareScope) {
  let module = null;
  if (globalThis?.__federation_shared__?.[shareScope]?.[name]) {
    const versionObj = globalThis.__federation_shared__[shareScope][name];
    const requiredVersion = moduleMap[name]?.requiredVersion;
    const hasRequiredVersion = !!requiredVersion;
    if (hasRequiredVersion) {
      const versionKey = Object.keys(versionObj).find((version) =>
        satisfy(version, requiredVersion)
      );
      if (versionKey) {
        const versionValue = versionObj[versionKey];
        module = await (await versionValue.get())();
      } else {
        console.log(
          `provider support ${name}(${versionKey}) is not satisfied requiredVersion(\${moduleMap[name].requiredVersion})`
        );
      }
    } else {
      const versionKey = Object.keys(versionObj)[0];
      const versionValue = versionObj[versionKey];
      module = await (await versionValue.get())();
    }
  }
  if (module) {
    return flattenModule(module, name)
  }
}
async function getSharedFromLocal(name) {
  if (moduleMap[name]?.import) {
    let module = await (await moduleMap[name].get())();
    return flattenModule(module, name)
  } else {
    console.error(
      `consumer config import=false,so cant use callback shared module`
    );
  }
}
function flattenModule(module, name) {
  // use a shared module which export default a function will getting error 'TypeError: xxx is not a function'
  if (typeof module.default === 'function') {
    Object.keys(module).forEach((key) => {
      if (key !== 'default') {
        module.default[key] = module[key];
      }
    });
    moduleCache[name] = module.default;
    return module.default
  }
  if (module.default) module = Object.assign({}, module.default, module);
  moduleCache[name] = module;
  return module
}

var jsxRuntime = {exports: {}};

var reactJsxRuntime_production_min = {};

/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var f=reactExports,k=Symbol.for("react.element"),l=Symbol.for("react.fragment"),m$1=Object.prototype.hasOwnProperty,n=f.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,p={key:true,ref:true,__self:true,__source:true};
function q(c,a,g){var b,d={},e=null,h=null;void 0!==g&&(e=""+g);void 0!==a.key&&(e=""+a.key);void 0!==a.ref&&(h=a.ref);for(b in a)m$1.call(a,b)&&!p.hasOwnProperty(b)&&(d[b]=a[b]);if(c&&c.defaultProps)for(b in a=c.defaultProps,a) void 0===d[b]&&(d[b]=a[b]);return {$$typeof:k,type:c,key:e,ref:h,props:d,_owner:n.current}}reactJsxRuntime_production_min.Fragment=l;reactJsxRuntime_production_min.jsx=q;reactJsxRuntime_production_min.jsxs=q;

{
  jsxRuntime.exports = reactJsxRuntime_production_min;
}

var jsxRuntimeExports = jsxRuntime.exports;

var createRoot;
var m = reactDomExports;
{
  createRoot = m.createRoot;
  m.hydrateRoot;
}

const {Auth0Provider:Auth0ProviderBase,useAuth0: useAuth0$5} = await importShared('@auth0/auth0-react');

const AuthProvider = ({
  config,
  children
}) => {
  console.log("=".repeat(80));
  console.log("[AuthProvider] 🔐 Initializing Auth0Provider");
  console.log("[AuthProvider] Config received:", {
    domain: config.domain,
    clientId: config.clientId,
    audience: config.audience,
    redirectUri: config.redirectUri
  });
  console.log("[AuthProvider] Window location:", window.location.href);
  console.log("=".repeat(80));
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    Auth0ProviderBase,
    {
      domain: config.domain,
      clientId: config.clientId,
      authorizationParams: {
        redirect_uri: config.redirectUri,
        audience: config.audience
      },
      cacheLocation: "localstorage",
      useRefreshTokens: true,
      onRedirectCallback: (appState) => {
        console.log("[AuthProvider] 📥 onRedirectCallback triggered");
        console.log("[AuthProvider] appState received:", appState);
        console.log("[AuthProvider] Current URL:", window.location.href);
        try {
          const returnTo = appState?.returnTo || "/";
          console.log("[AuthProvider] Setting postLoginReturnTo:", returnTo);
          sessionStorage.setItem("postLoginReturnTo", returnTo);
          if (appState?.lob) {
            console.log("[AuthProvider] Preserving lob from appState:", appState.lob);
            sessionStorage.setItem("authLob", appState.lob);
          }
        } catch (e) {
          console.error("[AuthProvider] Failed to save to sessionStorage:", e);
        }
      },
      children
    }
  );
};

const STORAGE_KEYS_PREFIX = "@@auth0spajs@@";
const LOGOUT_EVENT = "mfe-logout";
const clearAuthStorage = () => {
  const keys = Object.keys(localStorage);
  keys.forEach((key) => {
    if (key.startsWith(STORAGE_KEYS_PREFIX)) {
      localStorage.removeItem(key);
    }
  });
  localStorage.removeItem("auth_token");
  localStorage.removeItem("user");
  console.log("[Logout Manager] Cleared all auth storage");
};
const broadcastLogout = () => {
  const event = new CustomEvent(LOGOUT_EVENT, {
    detail: { timestamp: Date.now() }
  });
  window.dispatchEvent(event);
  console.log("[Logout Manager] Broadcasted logout to embedded MFEs");
};
const performLogout = async (auth0Logout, returnTo = window.location.origin) => {
  console.log("[Logout Manager] Initiating logout...");
  broadcastLogout();
  clearAuthStorage();
  auth0Logout({
    logoutParams: {
      returnTo,
      federated: true
    }
  });
};
const listenForLogout = (callback) => {
  const handleLogoutEvent = () => {
    console.log("[Logout Manager] Logout event received");
    clearAuthStorage();
    callback();
  };
  window.addEventListener(LOGOUT_EVENT, handleLogoutEvent);
  return () => {
    window.removeEventListener(LOGOUT_EVENT, handleLogoutEvent);
  };
};

const {useLocation: useLocation$3} = await importShared('react-router-dom');

const useQueryBrand = () => {
  let location;
  let isInsideRouter = true;
  try {
    location = useLocation$3();
  } catch (e) {
    isInsideRouter = false;
    location = void 0;
    console.log("[useQueryBrand] Not in Router context, using window.location");
  }
  const [brand, setBrand] = reactExports.useState(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const lob = urlParams.get("lob");
    console.log("[useQueryBrand] Initial detection - lob from URL:", lob);
    return lob === "lifewise" ? "lifewise" : "pbc";
  });
  reactExports.useEffect(() => {
    if (!isInsideRouter || !location) {
      return;
    }
    const urlParams = new URLSearchParams(location.search);
    const lob = urlParams.get("lob");
    const detectedBrand = lob === "lifewise" ? "lifewise" : "pbc";
    console.log("[useQueryBrand] Location changed:", location.pathname + location.search);
    console.log("[useQueryBrand] Detected brand:", detectedBrand);
    if (brand !== detectedBrand) {
      console.log("[useQueryBrand] Brand changed from", brand, "to", detectedBrand);
      setBrand(detectedBrand);
    }
  }, [location, isInsideRouter, brand]);
  return brand;
};

const themes = {
  pbc: {
    primaryColor: "#007bff",
    // Blue
    secondaryColor: "#6c757d",
    backgroundColor: "#ffffff",
    textColor: "#212529"
  },
  lifewise: {
    primaryColor: "#dc3545",
    // Red
    secondaryColor: "#6c757d",
    backgroundColor: "#ffffff",
    textColor: "#212529"
  }
};
const BrandThemeContext = reactExports.createContext(void 0);
const BrandThemeProvider = ({ children, brand }) => {
  const queryBrand = useQueryBrand();
  const currentBrand = brand ?? queryBrand;
  const theme = themes[currentBrand];
  return /* @__PURE__ */ jsxRuntimeExports.jsx(BrandThemeContext.Provider, { value: { brand: currentBrand, theme }, children });
};
const useBrand = () => {
  const context = reactExports.useContext(BrandThemeContext);
  if (!context) {
    throw new Error("useBrand must be used within a BrandThemeProvider");
  }
  return context;
};

const {useAuth0: useAuth0$4} = await importShared('@auth0/auth0-react');

const {Link: Link$1,useLocation: useLocation$2} = await importShared('react-router-dom');
const Header = ({ showNavigation = false }) => {
  const { isAuthenticated, isLoading, user, loginWithRedirect, logout } = useAuth0$4();
  const { theme, brand } = useBrand();
  const location = useLocation$2();
  reactExports.useEffect(() => {
    const cleanup = listenForLogout(() => {
      window.location.href = window.location.origin;
    });
    return cleanup;
  }, []);
  const handleLogout = async () => {
    await performLogout(logout, window.location.origin);
  };
  const getLinkWithBrand = (path) => {
    if (brand === "lifewise") {
      return `${path}?lob=lifewise`;
    }
    const params = new URLSearchParams(location.search);
    const lob = params.get("lob");
    if (lob) {
      return `${path}?lob=${lob}`;
    }
    return path;
  };
  const brandName = brand === "lifewise" ? "Lifewise" : "PBC";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "header",
    {
      style: {
        background: theme.primaryColor,
        color: "white",
        padding: "1rem 2rem",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
      },
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { display: "flex", gap: "2rem", alignItems: "center" }, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { style: { margin: 0, fontSize: "1.5rem" }, children: [
            "🏠 ",
            brandName,
            " MFE App Authentication with Auth0"
          ] }),
          showNavigation && /* @__PURE__ */ jsxRuntimeExports.jsxs("nav", { style: { display: "flex", gap: "1rem" }, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Link$1, { to: getLinkWithBrand("/"), style: { color: "white", textDecoration: "none" }, children: "Home" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Link$1, { to: getLinkWithBrand("/benefits"), style: { color: "white", textDecoration: "none" }, children: "Benefits" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Link$1, { to: getLinkWithBrand("/claims"), style: { color: "white", textDecoration: "none" }, children: "Claims" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { style: { display: "flex", gap: "1rem", alignItems: "center" }, children: isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Loading..." }) : isAuthenticated && user ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            "👤 ",
            user.email || user.name
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: handleLogout,
              style: {
                background: "white",
                color: theme.primaryColor,
                border: "none",
                padding: "0.5rem 1rem",
                borderRadius: "4px",
                cursor: "pointer"
              },
              children: "Logout"
            }
          )
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: () => {
              try {
                sessionStorage.setItem("postLoginReturnTo", window.location.pathname + window.location.search);
              } catch (e) {
              }
              loginWithRedirect({ appState: { returnTo: window.location.pathname + window.location.search } });
            },
            style: {
              background: "white",
              color: theme.primaryColor,
              border: `2px solid ${theme.primaryColor}`,
              padding: "0.5rem 1rem",
              borderRadius: "4px",
              cursor: "pointer",
              fontWeight: "bold"
            },
            children: "Login"
          }
        ) })
      ]
    }
  );
};

const Footer = () => {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "footer",
    {
      style: {
        background: "#2C2F33",
        color: "white",
        padding: "1rem 2rem",
        textAlign: "center"
      },
      children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { style: { margin: 0 }, children: "© 2025 MFE App Authentication with Auth0" })
    }
  );
};

const ShellLayout = ({ children, showChrome = true, showNavigation = false }) => {
  if (!showChrome) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { display: "flex", flexDirection: "column", minHeight: "100vh" }, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Header, { showNavigation }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("main", { style: { flex: 1, padding: "2rem" }, children }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Footer, {})
  ] });
};

const {useAuth0: useAuth0$3} = await importShared('@auth0/auth0-react');

const {Link} = await importShared('react-router-dom');
const Home = () => {
  const { isAuthenticated, isLoading, user, loginWithRedirect } = useAuth0$3();
  const { theme } = useBrand();
  const hasSetupListener = reactExports.useRef(false);
  reactExports.useEffect(() => {
    if (hasSetupListener.current) return;
    const cleanup = listenForLogout(() => {
      window.location.href = window.location.origin;
    });
    hasSetupListener.current = true;
    return () => {
      hasSetupListener.current = false;
      cleanup();
    };
  }, []);
  const getLinkWithQuery = (path) => {
    return `${path}?lob=lifewise`;
  };
  if (isLoading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { style: { padding: "2rem", textAlign: "center" }, children: /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: "Loading..." }) });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { maxWidth: "800px", margin: "0 auto" }, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { children: "Welcome to MFE App Authentication with Auth0 🎉" }),
    isAuthenticated && user ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { style: { fontSize: "1.2rem" }, children: [
        "Hello, ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: user.email || user.name }),
        "!"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { marginTop: "2rem" }, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: "Available Micro-Frontends:" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { display: "flex", gap: "1rem", marginTop: "1rem" }, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Link,
            {
              to: getLinkWithQuery("/benefits"),
              style: {
                display: "inline-block",
                padding: "1rem 2rem",
                background: theme.primaryColor,
                color: theme.textColor,
                textDecoration: "none",
                borderRadius: "8px",
                fontWeight: "bold"
              },
              children: "📋 Benefits MFE"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Link,
            {
              to: getLinkWithQuery("/claims"),
              style: {
                display: "inline-block",
                padding: "1rem 2rem",
                background: theme.primaryColor,
                color: theme.textColor,
                textDecoration: "none",
                borderRadius: "8px",
                fontWeight: "bold"
              },
              children: "📄 Claims MFE"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { marginTop: "3rem", padding: "1rem", background: "#f0f0f0", borderRadius: "8px" }, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { children: "Architecture Highlights:" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("ul", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: "✅ Host, Benefits, and Claims MFEs share a single React instance" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: "✅ Each MFE authenticates independently with Auth0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: "✅ No tokens passed between apps (security best practice)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: "✅ Each MFE works standalone AND embedded" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: "✅ Independent build and deployment per MFE" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: "✅ Single logout clears all MFE sessions (SSO)" })
        ] })
      ] })
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { style: { fontSize: "1.2rem" }, children: "Please login to access the micro-frontends." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          onClick: () => {
            try {
              sessionStorage.setItem("postLoginReturnTo", window.location.pathname + window.location.search);
            } catch (e) {
            }
            loginWithRedirect({ appState: { returnTo: window.location.pathname + window.location.search } });
          },
          style: {
            padding: "1rem 2rem",
            background: theme.primaryColor,
            color: theme.textColor,
            border: "none",
            borderRadius: "8px",
            fontSize: "1.1rem",
            cursor: "pointer",
            fontWeight: "bold"
          },
          children: "Login with Auth0"
        }
      )
    ] })
  ] });
};

const remotesMap = {
'shared':{url:'http://localhost:3003/assets/remoteEntry.js',format:'esm',from:'vite'},
  'benefitsMfe':{url:'http://localhost:3001/assets/remoteEntry.js',format:'esm',from:'vite'},
  'claimsMfe':{url:'http://localhost:3002/assets/remoteEntry.js',format:'esm',from:'vite'}
};
                const currentImports = {};
                const loadJS = async (url, fn) => {
                    const resolvedUrl = typeof url === 'function' ? await url() : url;
                    const script = document.createElement('script');
                    script.type = 'text/javascript';
                    script.onload = fn;
                    script.src = resolvedUrl;
                    document.getElementsByTagName('head')[0].appendChild(script);
                };

                function get(name, remoteFrom) {
                    return __federation_import(name).then(module => () => {
                        if (remoteFrom === 'webpack') {
                            return Object.prototype.toString.call(module).indexOf('Module') > -1 && module.default ? module.default : module
                        }
                        return module
                    })
                }
                
                function merge(obj1, obj2) {
                  const mergedObj = Object.assign(obj1, obj2);
                  for (const key of Object.keys(mergedObj)) {
                    if (typeof mergedObj[key] === 'object' && typeof obj2[key] === 'object') {
                      mergedObj[key] = merge(mergedObj[key], obj2[key]);
                    }
                  }
                  return mergedObj;
                }

                const wrapShareModule = remoteFrom => {
                  return merge({
                    'react-router-dom':{'6.30.2':{get:()=>get(new URL('__federation_shared_react-router-dom-DwhFmbJv.js', import.meta.url).href, remoteFrom), loaded:1}},'@auth0/auth0-react':{'2.9.0':{get:()=>get(new URL('__federation_shared_@auth0/auth0-react-DWppJAvE.js', import.meta.url).href, remoteFrom), loaded:1}}
                  }, (globalThis.__federation_shared__ || {})['default'] || {});
                };

                async function __federation_import(name) {
                    currentImports[name] ??= import(name);
                    return currentImports[name]
                }

                async function __federation_method_ensure(remoteId) {
                    const remote = remotesMap[remoteId];
                    if (!remote.inited) {
                        if ('var' === remote.format) {
                            // loading js with script tag
                            return new Promise(resolve => {
                                const callback = () => {
                                    if (!remote.inited) {
                                        remote.lib = window[remoteId];
                                        remote.lib.init(wrapShareModule(remote.from));
                                        remote.inited = true;
                                    }
                                    resolve(remote.lib);
                                };
                                return loadJS(remote.url, callback);
                            });
                        } else if (['esm', 'systemjs'].includes(remote.format)) {
                            // loading js with import(...)
                            return new Promise((resolve, reject) => {
                                const getUrl = typeof remote.url === 'function' ? remote.url : () => Promise.resolve(remote.url);
                                getUrl().then(url => {
                                    import(/* @vite-ignore */ url).then(lib => {
                                        if (!remote.inited) {
                                            const shareScope = wrapShareModule(remote.from);
                                            lib.init(shareScope);
                                            remote.lib = lib;
                                            remote.lib.init(shareScope);
                                            remote.inited = true;
                                        }
                                        resolve(remote.lib);
                                    }).catch(reject);
                                });
                            })
                        }
                    } else {
                        return remote.lib;
                    }
                }

                function __federation_method_wrapDefault(module, need) {
                    if (!module?.default && need) {
                        let obj = Object.create(null);
                        obj.default = module;
                        obj.__esModule = true;
                        return obj;
                    }
                    return module;
                }

                function __federation_method_getRemote(remoteName, componentName) {
                    return __federation_method_ensure(remoteName).then((remote) => remote.get(componentName).then(factory => factory()));
                }

const {useAuth0: useAuth0$2} = await importShared('@auth0/auth0-react');

const {useLocation: useLocation$1} = await importShared('react-router-dom');
const BenefitsHost = () => {
  const containerRef = reactExports.useRef(null);
  const { isAuthenticated, isLoading, loginWithRedirect } = useAuth0$2();
  const location = useLocation$1();
  const { brand } = useBrand();
  reactExports.useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      try {
        sessionStorage.setItem("postLoginReturnTo", window.location.pathname + window.location.search);
      } catch (e) {
      }
      loginWithRedirect({ appState: { returnTo: window.location.pathname + window.location.search } });
      return;
    }
    console.log(`[host] Loading Benefits MFE for brand: ${brand}`);
    console.log(`[host] Current URL: ${window.location.href}`);
    console.log(`[host] Query params: ${location.search}`);
    let unmountFn = null;
    (async () => {
      try {
        console.log("[host] Loading Benefits MFE...");
        console.log("[host] Container element:", containerRef.current);
        const mod = await __federation_method_getRemote("benefitsMfe" , "./mount").then(module=>__federation_method_wrapDefault(module, true));
        console.log("[host] Module loaded:", mod);
        console.log("[host] Mount function exists?", typeof mod.mount);
        if (containerRef.current && mod.mount) {
          const currentPath = location.pathname.replace("/benefits", "") || "/";
          const queryParams = location.search;
          const initialPath = currentPath + queryParams;
          console.log("[host] Calling mount with path:", initialPath, "brand:", brand);
          unmountFn = mod.mount(containerRef.current, {
            initialPath,
            // Pass path with query params
            showChrome: false,
            // Hide remote's header/footer
            embedded: true,
            lob: brand
            // Pass brand to remote (non-sensitive)
          });
          console.log(`[host] Benefits MFE mounted successfully with brand: ${brand}`);
          console.log("[host] Container innerHTML:", containerRef.current.innerHTML.substring(0, 200));
        } else {
          console.error("[host] Mount failed - container or mount missing", {
            hasContainer: !!containerRef.current,
            hasMount: !!mod.mount
          });
        }
      } catch (err) {
        console.error("[host] Failed to load Benefits MFE:", err);
        if (containerRef.current) {
          containerRef.current.innerHTML = '<div style="padding:2rem;color:red;">Failed to load Benefits MFE.</div>';
        }
      }
    })();
    return () => {
      if (unmountFn) {
        try {
          unmountFn();
        } catch (e) {
          console.warn("[host] Unmount error:", e);
        }
      }
    };
  }, [isAuthenticated, isLoading, loginWithRedirect, location.pathname, location.search, brand]);
  if (isLoading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { style: { padding: "2rem", textAlign: "center" }, children: /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: "Loading..." }) });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "remote-container", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { ref: containerRef, id: "benefits-mfe-container" }) });
};

const {useAuth0: useAuth0$1} = await importShared('@auth0/auth0-react');

const {useLocation} = await importShared('react-router-dom');

const ClaimsHost = () => {
  const containerRef = reactExports.useRef(null);
  const { isAuthenticated, isLoading, loginWithRedirect } = useAuth0$1();
  const location = useLocation();
  reactExports.useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      try {
        sessionStorage.setItem("postLoginReturnTo", window.location.pathname + window.location.search);
      } catch (e) {
      }
      loginWithRedirect({ appState: { returnTo: window.location.pathname + window.location.search } });
      return;
    }
    console.log("We Are authenticated, loading claims MFE...");
    let unmountFn = null;
    (async () => {
      try {
        console.log("[host] Loading Claims MFE...");
        console.log("[host] Container element:", containerRef.current);
        const mod = await __federation_method_getRemote("claimsMfe" , "./mount").then(module=>__federation_method_wrapDefault(module, true));
        console.log("[host] Module loaded:", mod);
        console.log("[host] Mount function exists?", typeof mod.mount);
        if (containerRef.current && mod.mount) {
          const currentPath = location.pathname.replace("/claims", "") || "/";
          console.log("[host] Calling mount with path:", currentPath);
          unmountFn = mod.mount(containerRef.current, {
            initialPath: currentPath,
            showChrome: false,
            // Hide remote's header/footer
            embedded: true
          });
          console.log("[host] Claims MFE mounted successfully");
          console.log("[host] Container innerHTML:", containerRef.current.innerHTML.substring(0, 200));
        } else {
          console.error("[host] Mount failed - container or mount missing", {
            hasContainer: !!containerRef.current,
            hasMount: !!mod.mount
          });
        }
      } catch (err) {
        console.error("[host] Failed to load Claims MFE:", err);
        if (containerRef.current) {
          containerRef.current.innerHTML = '<div style="padding:2rem;color:red;">Failed to load Claims MFE.</div>';
        }
      }
    })();
    return () => {
      if (unmountFn) {
        try {
          unmountFn();
        } catch (e) {
          console.warn("[host] Unmount error:", e);
        }
      }
    };
  }, [isAuthenticated, isLoading, loginWithRedirect, location.pathname]);
  if (isLoading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { style: { padding: "2rem", textAlign: "center" }, children: /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: "Loading..." }) });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "remote-container", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { ref: containerRef, id: "claims-mfe-container" }) });
};

const {useAuth0} = await importShared('@auth0/auth0-react');

const {useNavigate} = await importShared('react-router-dom');

const CallbackPage = () => {
  const { isLoading, error, getAccessTokenSilently, getIdTokenClaims, user } = useAuth0();
  const navigate = useNavigate();
  reactExports.useEffect(() => {
    const processCallback = async () => {
      if (!isLoading && !error) {
        console.log("=".repeat(80));
        console.log("[Lifewise CallbackPage] 🎉 Authentication Successful");
        console.log("=".repeat(80));
        try {
          const accessToken = await getAccessTokenSilently();
          console.log("[Lifewise CallbackPage] 📝 Access Token:", accessToken);
          const tokenParts = accessToken.split(".");
          if (tokenParts.length === 3) {
            const header = JSON.parse(atob(tokenParts[0]));
            const payload = JSON.parse(atob(tokenParts[1]));
            console.log("[Lifewise CallbackPage] 🔐 Access Token Details:");
            console.log("  Header:", header);
            console.log("  Payload:", payload);
            console.log("  - Issuer (iss):", payload.iss);
            console.log("  - Subject (sub):", payload.sub);
            console.log("  - Audience (aud):", payload.aud);
            console.log("  - Issued At (iat):", new Date(payload.iat * 1e3).toLocaleString());
            console.log("  - Expires At (exp):", new Date(payload.exp * 1e3).toLocaleString());
            console.log("  - Scopes:", payload.scope);
          }
          const idTokenClaims = await getIdTokenClaims();
          console.log("[Lifewise CallbackPage] 🆔 ID Token Claims:", idTokenClaims);
          console.log("[Lifewise CallbackPage] 👤 User Info:", user);
          console.log("  - Email:", user?.email);
          console.log("  - Name:", user?.name);
          console.log("  - User ID:", user?.sub);
          console.log("=".repeat(80));
        } catch (tokenError) {
          console.error("[Lifewise CallbackPage] ❌ Failed to get token:", tokenError);
        }
        const returnTo = sessionStorage.getItem("postLoginReturnTo") || "/";
        console.log("[Lifewise CallbackPage] Navigating to:", returnTo);
        sessionStorage.removeItem("postLoginReturnTo");
        navigate(returnTo, { replace: true });
      }
    };
    processCallback();
  }, [isLoading, error, navigate, getAccessTokenSilently, getIdTokenClaims, user]);
  if (error) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { padding: "2rem", textAlign: "center" }, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: "Authentication Error" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { style: { color: "red" }, children: error.message })
    ] });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { style: { padding: "2rem", textAlign: "center" }, children: /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: "Processing authentication..." }) });
};

const {Routes,Route} = await importShared('react-router-dom');
const App = () => {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(ShellLayout, { showChrome: true, showNavigation: true, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Routes, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/", element: /* @__PURE__ */ jsxRuntimeExports.jsx(Home, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/benefits", element: /* @__PURE__ */ jsxRuntimeExports.jsx(BenefitsHost, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/claims", element: /* @__PURE__ */ jsxRuntimeExports.jsx(ClaimsHost, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/callback", element: /* @__PURE__ */ jsxRuntimeExports.jsx(CallbackPage, {}) })
  ] }) });
};

const {BrowserRouter} = await importShared('react-router-dom');
const brand = "lifewise";
console.log(`[Lifewise Host] Starting with hardcoded brand: ${brand}`);
if (window.location.pathname === "/" && !window.location.search.includes("lob=")) {
  console.log("[Lifewise Host] Setting default ?lob=lifewise in URL");
  const newUrl = `${window.location.pathname}?lob=lifewise`;
  window.history.replaceState(null, "", newUrl);
}
const auth0Config = {
  domain: "dev-lifewisewa.us.auth0.com",
  clientId: "qZQEPwAE2WV2tEEmoIPhHaus6oKwpbpN",
  audience: "https://dev-lifewisewa.us.auth0.com/api/v2/",
  redirectUri: "http://localhost:6005/callback"
};
console.log(`[Lifewise Host] Auth0 Config:`, {
  domain: auth0Config.domain,
  clientId: auth0Config.clientId,
  redirectUri: auth0Config.redirectUri,
  brand
});
const root = createRoot(document.getElementById("root"));
root.render(
  /* @__PURE__ */ jsxRuntimeExports.jsx(React.StrictMode, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(
    AuthProvider,
    {
      config: {
        domain: auth0Config.domain,
        clientId: auth0Config.clientId,
        audience: auth0Config.audience,
        redirectUri: auth0Config.redirectUri
      },
      children: /* @__PURE__ */ jsxRuntimeExports.jsx(BrowserRouter, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(BrandThemeProvider, { brand, children: /* @__PURE__ */ jsxRuntimeExports.jsx(App, {}) }) })
    }
  ) })
);
