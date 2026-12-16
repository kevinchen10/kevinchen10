// The solver is a plain browser script (inlined into the game at build time); this loads it in Node.
import fs from 'node:fs';
const code = fs.readFileSync(new URL('../src/solver.js', import.meta.url), 'utf8');
export const { R, OPS, SYM, eq, show, solve, accept, showTree } =
  new Function(code + ';return {R,OPS,SYM,eq,show,solve,accept,showTree}')();
