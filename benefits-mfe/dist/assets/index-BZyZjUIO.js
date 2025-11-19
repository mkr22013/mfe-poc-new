import { mount } from './__federation_expose_Mount-Bvc-sKIN.js';

const root = document.getElementById("root");
if (root) {
  mount(root, {
    initialPath: "/",
    showChrome: true,
    // Show header/footer in standalone mode
    embedded: false
  });
}
