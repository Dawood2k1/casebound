/**
 * Module: scripts/javascript-check.cjs
 *
 * Parses every authored JavaScript file and rejects accidental TypeScript source.
 * This is the project-wide syntax gate used before the behavioural suites and Expo export.
 */
const fs = require('node:fs');
const path = require('node:path');
const parser = require('@babel/parser');

const projectRoot = path.resolve(__dirname, '..');
const sourceRoots = [
  path.join(projectRoot, 'App.js'),
  path.join(projectRoot, 'index.js'),
  path.join(projectRoot, 'src'),
  path.join(projectRoot, 'scripts'),
];
const javascriptExtensions = new Set(['.js', '.jsx', '.cjs']);
const typescriptExtensions = new Set(['.ts', '.tsx']);
const javascriptFiles = [];
const typescriptFiles = [];
const undocumentedFiles = [];

function collectFiles(targetPath) {
  const stats = fs.statSync(targetPath);

  if (stats.isDirectory()) {
    for (const entry of fs.readdirSync(targetPath)) {
      collectFiles(path.join(targetPath, entry));
    }
    return;
  }

  const extension = path.extname(targetPath);

  if (javascriptExtensions.has(extension)) {
    javascriptFiles.push(targetPath);
  }

  if (typescriptExtensions.has(extension)) {
    typescriptFiles.push(targetPath);
  }
}

for (const sourceRoot of sourceRoots) {
  collectFiles(sourceRoot);
}

if (typescriptFiles.length > 0) {
  const relativePaths = typescriptFiles
    .map((filePath) => path.relative(projectRoot, filePath))
    .join('\n');
  throw new Error(`TypeScript source files remain:\n${relativePaths}`);
}

for (const filePath of javascriptFiles) {
  const source = fs.readFileSync(filePath, 'utf8');
  if (!source.startsWith('/**\n * Module: ')) {
    undocumentedFiles.push(filePath);
  }
  parser.parse(source, {
    sourceType: 'unambiguous',
    plugins: ['jsx'],
  });
}

// Treat the module summary as part of the source-quality gate so newly added
// files cannot silently return the project to its previous undocumented state.
if (undocumentedFiles.length > 0) {
  const relativePaths = undocumentedFiles
    .map((filePath) => path.relative(projectRoot, filePath))
    .join('\n');
  throw new Error(`JavaScript files missing module documentation:\n${relativePaths}`);
}

console.log(
  `JavaScript source check passed: ${javascriptFiles.length} documented files parsed and no TypeScript source files found.`,
);
