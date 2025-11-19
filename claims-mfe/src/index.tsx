import './index.css';
import { mount } from './mfeEntry';

// Standalone mode - mount with chrome (header/footer)
const container = document.getElementById('root');
if (container) {
  mount(container, { showChrome: true, embedded: false });
}
