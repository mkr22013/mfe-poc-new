import { mount } from './mfeEntry';
import './index.css';

/**
 * Standalone mode entry point
 * When running benefits-mfe directly (npm run dev or preview)
 */
const root = document.getElementById('root');

if (root) {
  mount(root, {
    initialPath: '/',
    showChrome: true,  // Show header/footer in standalone mode
    embedded: false,
  });
}
