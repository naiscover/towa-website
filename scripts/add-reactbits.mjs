// Add React Bits components from the official registry.
// Usage: npm run reactbits -- DecryptedText SplitText
// Files go to src/components/<Name>/; npm dependencies are installed.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { execSync } from 'node:child_process';

const names = process.argv.slice(2);
if (!names.length) {
  console.error('Give at least one component name, e.g. npm run reactbits -- DecryptedText');
  process.exit(1);
}

const deps = new Set();
for (const name of names) {
  const url = `https://reactbits.dev/r/${name}-JS-CSS.json`;
  const res = await fetch(url);
  if (!res.ok) {
    console.error(`${name}: not found (${res.status}). Check the name on reactbits.dev.`);
    process.exitCode = 1;
    continue;
  }
  const item = await res.json();
  for (const file of item.files) {
    const out = join('src/components', file.path);
    await mkdir(dirname(out), { recursive: true });
    await writeFile(out, file.content);
    console.log(`wrote ${out}`);
  }
  (item.dependencies || []).forEach(d => deps.add(d));
}

if (deps.size) {
  const list = [...deps].join(' ');
  console.log(`installing ${list}`);
  execSync(`npm install ${list}`, { stdio: 'inherit' });
}
