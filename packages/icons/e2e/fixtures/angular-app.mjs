// The Angular app the browser suite hydrates: rendered by @angular/platform-server
// when the fixtures are built (build-fixtures.mjs), then hydrated in the browser
// (angular.mjs). The icons come from the built dist/: linked ahead of time for
// the browser (the Angular linker, as an app's build runs it), JIT-compiled on
// the server. The app component itself is JIT-compiled on both sides.
import { Component, signal } from '@angular/core';
import { Check, LucideAngularModule, LucideBell, LucideCheck, LucideDynamicIcon, provideLucideConfig, provideLucideIcons } from '../../dist/angular/index.js';
import { LucideCopy, LucideMenu, LucideSquare } from '../../dist/angular/morph/index.js';

const log = (what) => typeof window !== 'undefined' && window.events.push(what);

export class App {
  copied = signal(false);
  constructor() {
    if (typeof window !== 'undefined') window.setCopied = (v) => this.copied.set(v);
  }
  log(what) {
    log(what);
  }
}

Component({
  selector: 'app-root',
  imports: [LucideCheck, LucideBell, LucideDynamicIcon, LucideAngularModule, LucideMenu, LucideCopy, LucideSquare],
  providers: [provideLucideIcons(LucideBell), LucideAngularModule.pick({ Check }).providers, provideLucideConfig({ duration: 600 })],
  template: `
    <section>
      <svg lucideCheck trigger="mount" [size]="32" id="ng-check" (drawComplete)="log('angular:check')"></svg>
      <button id="ng-btn"><svg lucideBell trigger="hover" id="ng-bell"></svg> Bell</button>
      <button id="ng-dyn-btn"><svg lucideIcon="bell" trigger="hover" id="ng-dyn"></svg> Dynamic</button>
      <lucide-icon name="check" trigger="mount" id="ng-legacy" (drawComplete)="log('angular:legacy')"></lucide-icon>
      <button id="ng-menu-btn"><svg lucideMenu morphTo="x" [size]="40" id="ng-menu" (activeChange)="log('angular:menu:' + $event)"></svg> Menu</button>
      <svg lucideCopy morphTo="check" [active]="copied()" [size]="40" id="ng-copy"></svg>
      <button id="ng-new-btn"><svg lucideSquare morphTo="square-check" [size]="40" id="ng-new"></svg> 0.4</button>
    </section>
  `,
})(App);
