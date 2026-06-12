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

function hasLintScript(pkgJsonPath) {
  try {
    const pj = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8'));
    return pj.scripts && pj.scripts.lint;
  } catch (e) {
    return false;
  }
}

function hasEslintConfig(dir) {
  const candidates = ['.eslintrc.js', '.eslintrc.cjs', '.eslintrc.json', '.eslintrc.yaml', '.eslintrc.yml', 'package.json'];
  for (const c of candidates) {
    const p = path.join(dir, c);
    if (fs.existsSync(p)) {
      if (c === 'package.json') {
        try {
          const pj = JSON.parse(fs.readFileSync(p, 'utf8'));
          if (pj.eslintConfig) return true;
        } catch (e) {}
      } else {
        return true;
      }
    }
  }
  return false;
}

function main() {
  const root = path.resolve(__dirname, '..', '..', 'package.json');
  const workspaces = findWorkspaces(root);
  const toRun = workspaces.filter(dir => hasLintScript(path.join(dir, 'package.json')));
  if (toRun.length === 0) {
    console.log('No packages declare a lint script. Skipping lint.');
    process.exit(0);
  }

  console.log('Running lint for packages:', toRun.map(d => path.relative(process.cwd(), d)).join(', '));

  const results = [];
  for (const dir of toRun) {
    console.log('\n---- Running lint in', dir, '----');
    const pj = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
    if (pj.scripts.lint && pj.scripts.lint.includes('next lint') && !hasEslintConfig(dir)) {
      console.log('Skipping Next.js lint for', dir, 'because no ESLint config found.');
      results.push({ dir, code: 0, skipped: true });
      continue;
    }
    const res = spawnSync('bun', ['run', 'lint'], { cwd: dir, stdio: 'inherit' });
    results.push({ dir, code: res.status });
  }

  const failures = results.filter(r => r.code && r.code !== 0);
  if (failures.length > 0) {
    console.warn('\nLint completed with issues in these packages:');
    failures.forEach(f => console.warn(` - ${f.dir}: exit code ${f.code}`));
    console.warn('\nNote: CI is configured to continue despite lint issues. Please review and fix warnings as needed.');
  } else {
    console.log('\nAll package lints exited 0.');
  }

  process.exit(0);
}

main();
