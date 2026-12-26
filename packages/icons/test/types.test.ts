// @vitest-environment node
import { join } from 'node:path';
import ts from 'typescript';
import { expect, it } from 'vitest';

const OPTIONS: ts.CompilerOptions = {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  lib: ['lib.es2022.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
  strict: true,
  skipLibCheck: true,
  noEmit: true,
  types: [],
};

/** The built declarations as an app sees them: test/types/usage.tsx says what must pass and what must not. */
it('the built types take what they should and refuse what they should', () => {
  const program = ts.createProgram([join(__dirname, 'types/usage.tsx')], OPTIONS);
  const found = ts.getPreEmitDiagnostics(program).map((d) => {
    const at = d.file && d.start != null ? `${d.file.fileName.split('/').pop()}:${d.file.getLineAndCharacterOfPosition(d.start).line + 1} ` : '';
    return at + ts.flattenDiagnosticMessageText(d.messageText, ' ');
  });
  expect(found).toEqual([]);
});

/** morphTo takes any string, so nothing above fails if the names are lost: ask for them as an editor does. */
it('an editor offers the names an icon can morph to', () => {
  const file = join(__dirname, 'types/completions.ts');
  const at = 'morphTo: ';
  const text = ['react', 'vue', 'solid', 'svelte'].map((f) => `import type { Menu as ${f} } from '../../dist/${f}/morph/index.js';`).join('\n') + `
import { createIcon, Menu } from '../../dist/morph/index.js';
import type { LucideMenu } from '../../dist/angular/morph/index.js';
import type { ComponentProps } from 'react';
import type { ComponentProps as SvelteProps } from 'svelte';
declare const r: (p: ComponentProps<typeof react>) => void; r({ ${at}'' });
declare const v: (p: InstanceType<typeof vue>['$props']) => void; v({ ${at}'' });
declare const s: typeof solid; s({ ${at}'' });
declare const w: (p: SvelteProps<typeof svelte>) => void; w({ ${at}'' });
declare const a: (p: { morphTo: ReturnType<LucideMenu['morphTo']> }) => void; a({ ${at}'' });
createIcon(Menu, null, { ${at}'' });
`;
  const service = ts.createLanguageService({
    ...ts.createCompilerHost(OPTIONS),
    getCompilationSettings: () => OPTIONS,
    getScriptFileNames: () => [file],
    getScriptVersion: () => '1',
    getScriptSnapshot: (f) => {
      const t = f.endsWith('types/completions.ts') || f === file ? text : ts.sys.readFile(f);
      return t === undefined ? undefined : ts.ScriptSnapshot.fromString(t);
    },
  });
  const offered = [...text.matchAll(/morphTo: '/g)].map((m) => service.getCompletionsAtPosition(file, m.index + m[0].length, {})?.entries.map((e) => e.name) ?? []);
  expect(offered).toHaveLength(6);
  for (const names of offered) expect(names).toEqual(expect.arrayContaining(['x', 'arrow-left', 'ArrowLeft']));
});

/** Every name the types offer, in both spellings, is one morphTo finds. */
it('each name offered has its pair', async () => {
  const { readdirSync, readFileSync } = await import('node:fs');
  const { pathToFileURL } = await import('node:url');
  const { findPair } = await import('../src/morph/runtime');
  const dir = join(__dirname, '../dist/morph/icons');
  const missing: string[] = [];
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.d.ts'))) {
    const { default: icon } = await import(/* @vite-ignore */ pathToFileURL(join(dir, f.replace('.d.ts', '.js'))).href);
    const names = [...readFileSync(join(dir, f), 'utf8').match(/type To = (.*);/)![1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
    if (!names.length) missing.push(f);
    for (const n of names) if (!findPair(icon, n)) missing.push(`${icon.name} -> ${n}`);
  }
  expect(missing).toEqual([]);
});

it('getIcon finds an icon by every name Lucide has for it, XCircle and CalendarX2 among them', async () => {
  const { readFileSync } = await import('node:fs');
  const { getIcon, registerIcons } = await import('../src/core/registry');
  const { icons } = JSON.parse(readFileSync(join(__dirname, '../dist/meta.json'), 'utf8')) as { icons: { name: string; aliases: string[]; exports: string[] }[] };
  registerIcons(icons.map((i) => ({ name: i.name, aliases: i.aliases, node: [] })));
  const missing = icons.flatMap((i) => [i.name, ...i.aliases, ...i.exports]).filter((n) => !getIcon(n));
  expect(missing).toEqual([]);
});
