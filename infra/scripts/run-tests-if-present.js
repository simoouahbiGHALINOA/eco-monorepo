const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

function findWorkspaces(rootPkg) {
  const pkg = JSON.parse(fs.readFileSync(rootPkg, 'utf8'));
  const globs = pkg.workspaces || [];
  const dirs = [];
  globs.forEach(g => {
    const base = g.replace(/\*.*$/, '').replace(/\/$/, '');
    const full = path.join(path.dirname(rootPkg), base);
    if (!fs.existsSync(full)) return;
    fs.readdirSync(full, { withFileTypes: true }).forEach(d => {
      if (!d.isDirectory()) return;
      const candidate = path.join(full, d.name);
      const pj = path.join(candidate, 'package.json');
      if (fs.existsSync(pj)) dirs.push(candidate);
    });
  });
  return dirs;
}

function hasTestScript(pkgJsonPath) {
  try {
    const pj = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8'));
    return pj.scripts && pj.scripts.test && !pj.scripts.test.includes('no test specified');
  } catch (e) {
    return false;
  }
}

async function main() {
  const root = path.resolve(__dirname, '..', '..', 'package.json');
  const workspaces = findWorkspaces(root);
  if (workspaces.length === 0) {
    console.log('No workspaces found.');
    process.exit(0);
  }

  const toRun = workspaces.filter(dir => hasTestScript(path.join(dir, 'package.json')));
  if (toRun.length === 0) {
    console.log('No packages declare a test script. Skipping tests.');
    process.exit(0);
  }

  console.log('Running tests for packages:', toRun.map(d => path.relative(process.cwd(), d)).join(', '));

  let failed = [];
  for (const dir of toRun) {
    console.log('\n---- Running tests in', dir, '----');
    const pj = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
    let res;
    if (pj.scripts && pj.scripts.test && pj.scripts.test.includes('jest')) {
      res = spawnSync('bun', ['jest', '--passWithNoTests'], { cwd: dir, stdio: 'inherit' });
    } else {
      res = spawnSync('bun', ['run', 'test'], { cwd: dir, stdio: 'inherit' });
    }
    if (res.status !== 0) {
      failed.push({ dir, code: res.status });
    }
  }

  if (failed.length > 0) {
    console.error('\nSome package tests failed:');
    failed.forEach(f => console.error(` - ${f.dir}: exit code ${f.code}`));
    process.exit(1);
  }

  console.log('\nAll package tests passed.');
  process.exit(0);
}

main();
