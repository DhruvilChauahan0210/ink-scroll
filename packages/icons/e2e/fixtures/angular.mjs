// Hydrates the server-rendered Angular app (zoneless), as `ng serve` would after SSR.
import '@angular/compiler';
import { provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication, provideClientHydration } from '@angular/platform-browser';
import { App } from './angular-app.mjs';

window.events = [];
window.errors = [];
const error = console.error;
console.error = (...a) => {
  window.errors.push(a.map(String).join(' '));
  error(...a);
};

bootstrapApplication(App, { providers: [provideZonelessChangeDetection(), provideClientHydration()] }).then(
  () => (window.ready = true),
  (e) => window.errors.push(String(e)),
);
