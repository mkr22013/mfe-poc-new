import { importShared } from './__federation_fn_import-CnS5z0O8.js';
import { r as reactExports } from './index-Dm_EQZZA.js';
import { r as reactDomExports } from './index-COvqqES_.js';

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

const {Auth0Provider:Auth0ProviderBase,useAuth0: useAuth0$3} = await importShared('@auth0/auth0-react');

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

const {useState: useState$1,useEffect: useEffect$3} = await importShared('react');

const {useLocation: useLocation$1} = await importShared('react-router-dom');

const useQueryBrand = () => {
  let location;
  let isInsideRouter = true;
  try {
    location = useLocation$1();
  } catch (e) {
    isInsideRouter = false;
    location = void 0;
    console.log("[useQueryBrand] Not in Router context, using window.location");
  }
  const [brand, setBrand] = useState$1(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const lob = urlParams.get("lob");
    console.log("[useQueryBrand] Initial detection - lob from URL:", lob);
    return lob === "lifewise" ? "lifewise" : "pbc";
  });
  useEffect$3(() => {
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

const {createContext,useContext} = await importShared('react');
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
const BrandThemeContext = createContext(void 0);
const BrandThemeProvider = ({ children, brand }) => {
  const queryBrand = useQueryBrand();
  const currentBrand = brand ?? queryBrand;
  const theme = themes[currentBrand];
  return /* @__PURE__ */ jsxRuntimeExports.jsx(BrandThemeContext.Provider, { value: { brand: currentBrand, theme }, children });
};
const useBrand = () => {
  const context = useContext(BrandThemeContext);
  if (!context) {
    throw new Error("useBrand must be used within a BrandThemeProvider");
  }
  return context;
};

const {useEffect: useEffect$2} = await importShared('react');

const {useAuth0: useAuth0$2} = await importShared('@auth0/auth0-react');

const {Link,useLocation} = await importShared('react-router-dom');
const Header = ({ showNavigation = false }) => {
  const { isAuthenticated, isLoading, user, loginWithRedirect, logout } = useAuth0$2();
  const { theme, brand } = useBrand();
  const location = useLocation();
  useEffect$2(() => {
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
            /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: getLinkWithBrand("/"), style: { color: "white", textDecoration: "none" }, children: "Home" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: getLinkWithBrand("/benefits"), style: { color: "white", textDecoration: "none" }, children: "Benefits" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: getLinkWithBrand("/claims"), style: { color: "white", textDecoration: "none" }, children: "Claims" })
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

const getBrandFromLocation = () => {
  const params = new URLSearchParams(window.location.search);
  const lob = params.get("lob");
  if (lob === "lifewise") {
    console.log("[Brand] Detected: lifewise");
    return "lifewise";
  }
  console.log("[Brand] Detected: pbc (default)");
  return "pbc";
};
const getBrand = (propBrand) => {
  if (propBrand && (propBrand === "pbc" || propBrand === "lifewise")) {
    console.log(`[Brand] Using prop: ${propBrand}`);
    return propBrand;
  }
  return getBrandFromLocation();
};

const getAuth0ConfigForBrand = (brand) => {
  if (brand === "lifewise") {
    const config2 = {
      domain: "dev-lifewisewa.us.auth0.com",
      clientId: "qZQEPwAE2WV2tEEmoIPhHaus6oKwpbpN",
      audience: "https://dev-lifewisewa.us.auth0.com/api/v2/",
      redirectUri: "http://localhost:3001/callback"
    };
    console.log("[Auth0 Config] Lifewise:", {
      domain: config2.domain,
      clientId: config2.clientId,
      redirectUri: config2.redirectUri
    });
    return config2;
  }
  const config = {
    domain: "dev-premera.us.auth0.com",
    clientId: "CUHUgdd8Dzz2rFX17fqbysaaVMMFAEKB",
    audience: "https://dev-premera.us.auth0.com/api/v2/",
    redirectUri: "http://localhost:3001/callback"
  };
  console.log("[Auth0 Config] PBC:", {
    domain: config.domain,
    clientId: config.clientId,
    redirectUri: config.redirectUri
  });
  return config;
};
const validateAuth0Config = (config, brand) => {
  const missing = [];
  if (!config.domain) missing.push("domain");
  if (!config.clientId) missing.push("clientId");
  if (!config.redirectUri) missing.push("redirectUri");
  if (missing.length > 0) {
    console.error(`[Auth0 Config] Missing ${brand.toUpperCase()} configuration:`, missing);
    return false;
  }
  return true;
};

const mockBenefits = [
  { id: 1, name: "Health Insurance", type: "health", amount: "$500/mo" },
  { id: 2, name: "Dental Coverage", type: "dental", amount: "$100/mo" },
  { id: 3, name: "401k Match", type: "retirement", amount: "5%" },
  { id: 4, name: "Life Insurance", type: "insurance", amount: "$50k" },
  { id: 5, name: "Vision Care", type: "vision", amount: "$50/mo" }
];
const BenefitsFilter = ({ selectedType, onTypeChange }) => {
  const filteredBenefits = selectedType === "all" ? mockBenefits : mockBenefits.filter((b) => b.type === selectedType);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { marginBottom: "1rem" }, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("label", { style: { marginRight: "1rem", fontWeight: "bold" }, children: "Filter by type:" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "select",
        {
          value: selectedType,
          onChange: (e) => onTypeChange(e.target.value),
          style: {
            padding: "0.5rem",
            fontSize: "1rem",
            borderRadius: "4px",
            border: "1px solid #ccc"
          },
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "all", children: "All Benefits" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "health", children: "Health" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "dental", children: "Dental" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "vision", children: "Vision" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "retirement", children: "Retirement" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "insurance", children: "Insurance" })
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { style: { display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))" }, children: filteredBenefits.map((benefit) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        style: {
          padding: "1rem",
          border: "1px solid #ddd",
          borderRadius: "8px",
          background: "white"
        },
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { style: { margin: "0 0 0.5rem 0" }, children: benefit.name }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { style: { margin: 0, color: "#666" }, children: [
            "Type: ",
            benefit.type
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { style: { margin: 0, fontWeight: "bold", color: "#5865F2" }, children: benefit.amount })
        ]
      },
      benefit.id
    )) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { style: { marginTop: "1rem", color: "#666" }, children: [
      "Showing ",
      filteredBenefits.length,
      " of ",
      mockBenefits.length,
      " benefits"
    ] })
  ] });
};

const {useState,useEffect: useEffect$1} = await importShared('react');

const {useAuth0: useAuth0$1} = await importShared('@auth0/auth0-react');
const BenefitsPage = () => {
  const { isAuthenticated, isLoading, loginWithRedirect, user, getAccessTokenSilently } = useAuth0$1();
  const [benefitType, setBenefitType] = useState("all");
  const [checkingAuth, setCheckingAuth] = useState(true);
  const urlParams = new URLSearchParams(window.location.search);
  const lob = urlParams.get("lob") || "pbc";
  useEffect$1(() => {
    const checkAuth = async () => {
      if (isLoading) return;
      if (!isAuthenticated) {
        try {
          console.log("[BenefitsPage] Attempting silent auth for brand:", lob);
          await getAccessTokenSilently();
          console.log("[BenefitsPage] ✅ Silent auth successful");
        } catch (error) {
          console.log("[BenefitsPage] ⚠️ Silent auth failed, user needs to login:", error);
        }
      }
      setCheckingAuth(false);
    };
    checkAuth();
  }, [isLoading, isAuthenticated, getAccessTokenSilently, lob]);
  if (isLoading || checkingAuth) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { style: { padding: "2rem", textAlign: "center" }, children: /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: "Loading..." }) });
  }
  if (!isAuthenticated) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { padding: "2rem", textAlign: "center" }, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: "Please login to view benefits" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          onClick: () => {
            const returnPath = window.location.pathname + window.location.search;
            console.log("[BenefitsPage] 🚀 Starting Login Flow");
            console.log("[BenefitsPage] Current URL:", window.location.href);
            console.log("[BenefitsPage] Detected LOB:", lob);
            console.log("[BenefitsPage] Return path being saved:", returnPath);
            console.log("[BenefitsPage] Redirect URI from env:", "http://localhost:3001/callback");
            sessionStorage.setItem("postLoginReturnTo", returnPath);
            sessionStorage.setItem("authLob", lob);
            console.log("[BenefitsPage] ✅ Saved to sessionStorage:", { returnPath, lob });
            const redirectConfig = {
              authorizationParams: {
                redirect_uri: "http://localhost:3001/callback"
              },
              appState: {
                returnTo: returnPath,
                lob
                // Critical: preserve brand through redirect
              }
            };
            console.log("[BenefitsPage] Calling loginWithRedirect with:", redirectConfig);
            loginWithRedirect(redirectConfig);
          },
          style: {
            padding: "1rem 2rem",
            background: "#5865F2",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            marginTop: "1rem"
          },
          children: "Login"
        }
      )
    ] });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { maxWidth: "1000px", margin: "0 auto" }, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { children: "Benefits Dashboard 📋" }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { style: { fontSize: "0.9rem", color: "#888" }, children: [
      "Brand: ",
      lob
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { style: { fontSize: "1.1rem", color: "#666" }, children: [
      "Welcome, ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: user?.email || user?.name }),
      "!"
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { style: { marginTop: "2rem" }, children: /* @__PURE__ */ jsxRuntimeExports.jsx(BenefitsFilter, { selectedType: benefitType, onTypeChange: setBenefitType }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { marginTop: "2rem", padding: "1rem", background: "#f9f9f9", borderRadius: "8px" }, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { children: "🎉 Benefits MFE is working!" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("ul", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: "✅ Authenticated with Auth0 independently" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: "✅ Sharing React instance with host (no hook errors)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: "✅ Can run standalone or embedded in host" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: "✅ No tokens passed from host (security best practice)" })
      ] })
    ] })
  ] });
};

const {useEffect} = await importShared('react');

const {useAuth0} = await importShared('@auth0/auth0-react');

const {useNavigate} = await importShared('react-router-dom');

const CallbackPage = () => {
  const { isLoading, error } = useAuth0();
  const navigate = useNavigate();
  useEffect(() => {
    console.log("[CallbackPage] State:", { isLoading, hasError: !!error });
    if (!isLoading && !error) {
      try {
        const returnTo = sessionStorage.getItem("postLoginReturnTo");
        console.log("[CallbackPage] Stored returnTo:", returnTo);
        console.log("[CallbackPage] Current URL:", window.location.href);
        console.log("[CallbackPage] URL search params:", window.location.search);
        if (returnTo) {
          sessionStorage.removeItem("postLoginReturnTo");
          console.log("[CallbackPage] Navigating to saved path:", returnTo);
          navigate(returnTo, { replace: true });
          return;
        }
      } catch (e) {
        console.error("[CallbackPage] SessionStorage error:", e);
      }
      console.log("[CallbackPage] No returnTo found, navigating to /");
      navigate("/", { replace: true });
    }
  }, [isLoading, error, navigate]);
  if (error) {
    console.error("[CallbackPage] ❌ Authentication Error:", {
      message: error.message,
      error,
      url: window.location.href,
      urlParams: new URLSearchParams(window.location.search).toString(),
      sessionReturnTo: sessionStorage.getItem("postLoginReturnTo")
    });
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { padding: "2rem", textAlign: "center" }, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: "Authentication Error" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { style: { color: "red", fontWeight: "bold" }, children: error.message }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("details", { style: { marginTop: "1rem", textAlign: "left", maxWidth: "600px", margin: "1rem auto" }, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("summary", { style: { cursor: "pointer", fontWeight: "bold" }, children: "Error Details (click to expand)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("pre", { style: { background: "#f5f5f5", padding: "1rem", borderRadius: "4px", overflow: "auto" }, children: JSON.stringify({
          message: error.message,
          name: error.name,
          currentUrl: window.location.href,
          savedReturnPath: sessionStorage.getItem("postLoginReturnTo")
        }, null, 2) })
      ] })
    ] });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { style: { padding: "2rem", textAlign: "center" }, children: /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: "Processing authentication..." }) });
};

const {Routes,Route} = await importShared('react-router-dom');
const App = ({ showChrome = false }) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(BrandThemeProvider, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(ShellLayout, { showChrome, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Routes, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/", element: /* @__PURE__ */ jsxRuntimeExports.jsx(BenefitsPage, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/callback", element: /* @__PURE__ */ jsxRuntimeExports.jsx(CallbackPage, {}) })
  ] }) }) });
};

const {BrowserRouter} = await importShared('react-router-dom');
function mount(container, options = {}) {
  const { initialPath = "/", showChrome = false, embedded = false, lob } = options;
  console.log("=".repeat(80));
  console.log("[benefits-mfe] 🚀 MOUNT CALLED");
  console.log("[benefits-mfe] Mount options:", { initialPath, showChrome, embedded, lob });
  console.log("[benefits-mfe] Window location:", window.location.href);
  console.log("[benefits-mfe] URL search params:", window.location.search);
  const brand = getBrand(lob);
  console.log(`[benefits-mfe] ✅ Resolved brand: ${brand}`);
  const auth0Config = getAuth0ConfigForBrand(brand);
  console.log("[benefits-mfe] 🔐 Auth0 Configuration for brand:", brand);
  console.log("[benefits-mfe] Auth0 Config:", {
    domain: auth0Config.domain,
    clientId: auth0Config.clientId,
    audience: auth0Config.audience,
    redirectUri: auth0Config.redirectUri
  });
  if (!validateAuth0Config(auth0Config, brand)) {
    console.error(`[benefits-mfe] ❌ Invalid Auth0 configuration for ${brand}. Check environment variables.`);
  } else {
    console.log(`[benefits-mfe] ✅ Auth0 config validated for ${brand}`);
  }
  console.log("=".repeat(80));
  let root = container.__mfe_root;
  if (!root) {
    root = createRoot(container);
    container.__mfe_root = root;
  }
  const appContent = /* @__PURE__ */ jsxRuntimeExports.jsx(BrowserRouter, { basename: embedded ? "/benefits" : "", children: /* @__PURE__ */ jsxRuntimeExports.jsx(App, { showChrome, initialPath }) });
  const finalContent = /* @__PURE__ */ jsxRuntimeExports.jsx(BrandThemeProvider, { brand, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
    AuthProvider,
    {
      config: {
        domain: auth0Config.domain,
        clientId: auth0Config.clientId,
        audience: auth0Config.audience,
        redirectUri: auth0Config.redirectUri
      },
      children: appContent
    }
  ) });
  try {
    root.render(finalContent);
    console.log(`[benefits-mfe] Mounted successfully with brand: ${brand}`);
  } catch (err) {
    console.error("[benefits-mfe] Mount failed:", err);
  }
  return () => {
    try {
      root.unmount();
      delete container.__mfe_root;
      console.log("[benefits-mfe] Unmounted");
    } catch (e) {
      console.warn("[benefits-mfe] Unmount failed:", e);
    }
  };
}
function unmount() {
  console.log("[benefits-mfe] Unmount called");
}
const mfeEntry = { mount, unmount };

export { mfeEntry as default, getBrandFromLocation as g, mount, unmount };
