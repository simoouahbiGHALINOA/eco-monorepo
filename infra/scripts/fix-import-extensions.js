#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const WORKSPACE_ROOT = path.join(__dirname, '..', '..');

// Find all TypeScript files
function findTsFiles(dir, extensions = ['.ts'], exclude = ['node_modules', 'dist', '.next']) {
  const files = [];
  const items = fs.readdirSync(dir);
  
  for (const item of items) {
    if (exclude.includes(item)) continue;
    
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      files.push(...findTsFiles(fullPath, extensions, exclude));
    } else if (extensions.some(ext => item.endsWith(ext))) {
      files.push(fullPath);
    }
  }
  
  return files;
}

// Fix imports in a file
function fixImportsInFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const originalContent = content;
  
  // Pattern 1: import/export statements with relative paths (no extension or .ts)
  // Matches: from './path' or from './path.ts'
  let fixed = content.replace(
    /from\s+['"](\.[^'"]+\.ts)['"]/g,
    (match, importPath) => {
      // Replace .ts with .js
      return `from '${importPath.replace(/\.ts$/, '.js')}'`;
    }
  );
  
  fixed = fixed.replace(
    /from\s+['"](\.[^'"]+?)(?<!\.js)(?<!\.ts)['"]/g,
    (match, importPath) => {
      // Add .js if no extension
      if (!importPath.match(/\.\w+$/)) {
        return `from '${importPath}.js'`;
      }
      return match;
    }
  );
  
  // Pattern 2: import/export star statements
  fixed = fixed.replace(
    /from\s+['"](\.[^'"]+\.ts)['"]/g,
    (match, importPath) => {
      return `from '${importPath.replace(/\.ts$/, '.js')}'`;
    }
  );
  
  fixed = fixed.replace(
    /from\s+['"](\.[^'"]+?)(?<!\.js)(?<!\.ts)['"]/g,
    (match, importPath) => {
      if (!importPath.match(/\.\w+$/) && !importPath.startsWith('@')) {
        return `from '${importPath}.js'`;
      }
      return match;
    }
  );
  
  if (fixed !== originalContent) {
    fs.writeFileSync(filePath, fixed);
    return true;
  }
  return false;
}

// Main function
function main() {
  const packagesToFix = [
    'packages/brain',
    'packages/contracts',
    'packages/memory-graph',
    'packages/analytics',
    'packages/auth',
    'packages/cache',
    'packages/compute',
    'packages/digital-twin',
    'packages/knowledge-graph',
    'packages/model-marketplace',
    'packages/monitoring',
    'packages/notifications',
    'packages/orchestration',
    'packages/payments',
    'packages/sdk',
    'packages/search',
    'packages/search-index',
    'packages/security',
    'packages/spatial-intelligence',
    'packages/storage'
  ];
  
  let totalFixed = 0;
  
  for (const pkg of packagesToFix) {
    const pkgPath = path.join(WORKSPACE_ROOT, pkg);
    
    if (!fs.existsSync(pkgPath)) {
      console.log(`⊘ Package not found: ${pkg}`);
      continue;
    }
    
    console.log(`\n📦 Processing ${pkg}...`);
    
    const tsFiles = findTsFiles(pkgPath);
    let fixedCount = 0;
    
    for (const file of tsFiles) {
      if (fixImportsInFile(file)) {
        fixedCount++;
        const relPath = path.relative(WORKSPACE_ROOT, file);
        console.log(`  ✓ Fixed: ${relPath}`);
      }
    }
    
    totalFixed += fixedCount;
    console.log(`  → ${fixedCount} files fixed`);
  }
  
  console.log(`\n✅ Total files fixed: ${totalFixed}`);
}

main();
