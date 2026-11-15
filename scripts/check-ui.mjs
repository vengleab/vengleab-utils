import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const coreControls = new Set(['Button', 'Input', 'Select', 'Textarea', 'Label', 'SearchInput']);
const sharedPatterns = new Set(['Card', 'Panel', 'PageHeader', 'SectionHeader', 'Toolbar', 'EmptyState', 'Alert', 'Text', 'IconBadge', 'Stack', 'Grid', 'StatsGrid', 'MetricCard', 'Field', 'ActionCard', 'Toggle', 'ChoiceCard', 'Badge', 'SegmentGroup', 'InputGroup']);
const nativeControls = new Set(['button', 'input', 'select', 'textarea']);
const errors = [];
let controls = 0;
let patterns = 0;

function files(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const target = path.join(directory, entry.name);
    return entry.isDirectory() ? files(target) : target.endsWith('.tsx') ? [target] : [];
  });
}

for (const file of files(path.join(root, 'pages'))) {
  const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const controlNames = new Set(coreControls);
  const patternNames = new Set(sharedPatterns);
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || !statement.importClause) continue;
    const module = statement.moduleSpecifier.text;
    const clause = statement.importClause;
    if (/components\/(DatePicker|InputMask)$/.test(module) && clause.name) controlNames.add(clause.name.text);
    if (/components\/ui$/.test(module) && clause.namedBindings && ts.isNamedImports(clause.namedBindings)) {
      for (const specifier of clause.namedBindings.elements) {
        if (coreControls.has((specifier.propertyName ?? specifier.name).text)) controlNames.add(specifier.name.text);
        if (sharedPatterns.has((specifier.propertyName ?? specifier.name).text)) patternNames.add(specifier.name.text);
      }
    }
  }
  function report(node, message) {
    const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
    errors.push(`${path.relative(root, file)}:${line}: ${message}`);
  }
  function visit(node) {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const name = node.tagName.getText(source);
      if (nativeControls.has(name)) report(node, `Use a shared UI component instead of <${name}>.`);
      if (controlNames.has(name)) controls++;
      if (patternNames.has(name)) patterns++;
      for (const attribute of node.attributes.properties) {
        if (!ts.isJsxAttribute(attribute)) continue;
        const attributeName = attribute.name.getText(source);
        if (controlNames.has(name) && ['className', 'style', 'focusRingClass'].includes(attributeName)) {
          report(attribute, `${name} appearance belongs in components/ui; use its typed variant and layout props.`);
        }
        if (patternNames.has(name) && attributeName === 'style') {
          report(attribute, `${name} visual styles belong in its shared variant.`);
        }
        if (patternNames.has(name) && attributeName === 'className' && attribute.initializer) {
          const value = attribute.initializer.getText(source);
          if (/(?:^|[\s"'`])(?:[\w-]+:)*(?:bg-|text-|font-|rounded|border|shadow|p[trblxy]?-|transition|duration-|opacity-|ring-)/.test(value)) {
            report(attribute, `${name} only accepts layout classes in pages; choose a shared variant for appearance.`);
          }
        }
        if (attributeName === 'className' && attribute.initializer && /\bui-[a-z]/.test(attribute.initializer.getText(source))) {
          report(attribute, 'Use the shared component instead of applying internal ui-* classes directly.');
        }
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} UI architecture violation(s).`);
  process.exitCode = 1;
} else {
  console.log(`UI architecture passed: ${controls} shared controls and ${patterns} shared patterns; no control style overrides or internal CSS bypasses in tool pages.`);
}
