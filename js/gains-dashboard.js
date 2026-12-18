import { initGainsConsole } from './gains-console.js?v=4';

export function initGainsDashboard() {
  const head = document.querySelector('#work > .strip-head');
  if (!head) return;
  head.classList.add('gains-heading');
  initGainsConsole(head);
}
