import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";

// Limites estruturais — os mesmos numeros que um quality gate de verdade usaria.
const LIMITS = { complexity: 8, functionLines: 40, moduleLines: 150 };

const DECISION_KINDS = new Set([
  ts.SyntaxKind.IfStatement,
  ts.SyntaxKind.ForStatement,
  ts.SyntaxKind.ForInStatement,
  ts.SyntaxKind.ForOfStatement,
  ts.SyntaxKind.WhileStatement,
  ts.SyntaxKind.DoStatement,
  ts.SyntaxKind.CaseClause,
  ts.SyntaxKind.CatchClause,
  ts.SyntaxKind.ConditionalExpression,
]);

const LOGICAL_OPS = new Set([
  ts.SyntaxKind.AmpersandAmpersandToken,
  ts.SyntaxKind.BarBarToken,
  ts.SyntaxKind.QuestionQuestionToken,
]);

/** Complexidade ciclomatica: 1 + numero de pontos de decisao. */
function cyclomaticComplexity(fnNode) {
  let complexity = 1;
  const visit = (node) => {
    if (DECISION_KINDS.has(node.kind)) {
      complexity++;
    } else if (
      ts.isBinaryExpression(node) &&
      LOGICAL_OPS.has(node.operatorToken.kind)
    ) {
      complexity++;
    }
    ts.forEachChild(node, visit);
  };
  ts.forEachChild(fnNode, visit);
  return complexity;
}

function functionName(node) {
  if (node.name && ts.isIdentifier(node.name)) return node.name.text;
  const parent = node.parent;
  if (parent && ts.isVariableDeclaration(parent) && ts.isIdentifier(parent.name)) {
    return parent.name.text;
  }
  return "(anonima)";
}

function lineSpan(sourceFile, node) {
  const start = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line;
  const end = sourceFile.getLineAndCharacterOfPosition(node.getEnd()).line;
  return end - start + 1;
}

function collectFunctions(sourceFile) {
  const fns = [];
  const visit = (node) => {
    if (
      ts.isFunctionDeclaration(node) ||
      ts.isFunctionExpression(node) ||
      ts.isArrowFunction(node) ||
      ts.isMethodDeclaration(node)
    ) {
      fns.push(node);
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return fns;
}

function listTsFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return listTsFiles(full);
    return entry.name.endsWith(".ts") ? [full] : [];
  });
}

let failed = false;

console.log("\n  Saude estrutural — o que o gate mede no lugar de cobertura de linha\n");

for (const file of listTsFiles("src")) {
  const code = readFileSync(file, "utf8");
  const sourceFile = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true);
  const moduleLines =
    sourceFile.getLineAndCharacterOfPosition(sourceFile.getEnd()).line + 1;
  const moduleOk = moduleLines <= LIMITS.moduleLines;
  failed ||= !moduleOk;

  console.log(`  ${file}`);
  console.log(
    `    linhas do modulo: ${moduleLines}/${LIMITS.moduleLines} ` +
      `${moduleOk ? "OK" : "ACIMA DO LIMITE"}`,
  );

  for (const fn of collectFunctions(sourceFile)) {
    const complexity = cyclomaticComplexity(fn);
    const lines = lineSpan(sourceFile, fn);
    const cOk = complexity <= LIMITS.complexity;
    const lOk = lines <= LIMITS.functionLines;
    failed ||= !cOk || !lOk;
    console.log(
      `    fn ${functionName(fn)}: ` +
        `complexidade ${complexity}/${LIMITS.complexity} ${cOk ? "OK" : "ACIMA"} · ` +
        `linhas ${lines}/${LIMITS.functionLines} ${lOk ? "OK" : "ACIMA"}`,
    );
  }
  console.log("");
}

if (failed) {
  console.error("  Estrutura ACIMA do limite — gate reprovado.\n");
  process.exit(1);
}
console.log("  Estrutura dentro dos limites — gate aprovado.\n");
