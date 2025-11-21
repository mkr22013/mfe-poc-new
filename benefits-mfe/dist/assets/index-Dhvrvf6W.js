import { g as getBrandFromLocation, mount } from './__federation_expose_Mount-CprVmg-E.js';

const root = document.getElementById("root");
if (root) {
  let brand = getBrandFromLocation();
  if (window.location.pathname === "/callback") {
    const savedLob = sessionStorage.getItem("authLob");
    if (savedLob === "lifewise" || savedLob === "pbc") {
      console.log(`[Benefits MFE] Callback: restoring brand from sessionStorage: ${savedLob}`);
      brand = savedLob;
    }
  }
  console.log(`[Benefits MFE] Starting in STANDALONE mode with brand: ${brand}`);
  mount(root, {
    initialPath: "/",
    showChrome: true,
    // Show header/footer in standalone mode
    embedded: false,
    lob: brand
    // Pass brand to mount function
  });
}
