const fs = require('fs');
const path = require('path');

// ================= CONFIG =================
const ROOT_DIR = './src';        // Change this to the folder you want, e.g., 'src'
const EXCLUDE = ['node_modules', '.git']; // Directories to ignore

// ================= FUNCTIONS =================
function printTree(dir, prefix = '') {
  if (!fs.existsSync(dir)) return;

  const items = fs.readdirSync(dir).filter(i => !EXCLUDE.includes(i));
  items.forEach((item, index) => {
    const isLast = index === items.length - 1;
    const fullPath = path.join(dir, item);
    const stats = fs.statSync(fullPath);
    const connector = isLast ? '└── ' : '├── ';

    console.log(prefix + connector + item);

    if (stats.isDirectory()) {
      printTree(fullPath, prefix + (isLast ? '    ' : '│   '));
    }
  });
}

// ================= RUN =================
console.log('Project Tree of:', path.resolve(ROOT_DIR));
printTree(ROOT_DIR);
