import { parser as js } from '@lezer/javascript';
import { parser as html } from '@lezer/html';
const ts = js.configure({ dialect: 'ts' });
type Summary = ReturnType<typeof analyze> & { version: number; lang: string };
type Model = import('monaco-editor').editor.ITextModel;
const cache = new WeakMap<Model, Summary>();
const controls: Record<string, string[]> = {
  IfStatement: ['if', '条件判断'],
  ForStatement: ['for', '循环'],
  WhileStatement: ['while', '循环'],
  DoStatement: ['do while', '循环'],
  SwitchStatement: ['switch', '分支'],
  TryStatement: ['try', '异常处理'],
  CatchClause: ['catch', '捕获异常']
};
export function analyze(text: string, language: string) {
  const scopes: { from: number; to: number; name: string[] }[] = [];
  let functions = 0,
    variables = 0,
    elements = 0;
  function scan(parser: typeof js, source: string, offset = 0) {
    parser.parse(source).iterate({
      enter(cursor) {
        const node = cursor.node;
        const from = node.from + offset,
          to = node.to + offset;
        const extract = (n: { from: number; to: number } | null | undefined) =>
          n ? source.slice(n.from, n.to) : '';
        let name;
        if (node.name === 'ScriptText') {
          scan(js, extract(node), from);
          return;
        }
        if (node.name === 'Element') {
          const tag = extract(node.firstChild?.getChild('TagName'));
          if (tag) {
            elements++;
            name = [tag, tag];
          }
        } else if (
          [
            'FunctionDeclaration',
            'FunctionExpression',
            'ArrowFunction',
            'MethodDeclaration'
          ].includes(node.name) ||
          (node.name === 'Property' && node.getChild('ParamList'))
        ) {
          functions++;
          const id = extract(
            node.getChild('VariableDefinition') ||
              node.getChild('PropertyDefinition') ||
              node.prevSibling?.prevSibling
          );
          name = ['function ' + (id || 'anonymous'), '函数 ' + (id || '匿名')];
        } else if (
          node.name === 'VariableDefinition' &&
          ['VariableDeclaration', 'ForOfSpec', 'ForInSpec'].includes(node.parent?.name ?? '')
        )
          variables++;
        else name = controls[node.name];
        if (name) scopes.push({ from, to, name });
      }
    });
  }
  const parser = { html, javascript: js, typescript: ts }[language];
  if (parser) scan(parser, text);
  return { functions, variables, elements, scopes, supported: !!parser };
}
export function overview(
  model: Model,
  file: string,
  zh: boolean,
  line?: number
) {
  const version = model.getVersionId(),
    lang = model.getLanguageId();
  let data = cache.get(model);
  if (!data || data.version !== version || data.lang !== lang) {
    data = { version, lang, ...analyze(model.getValue(), lang) };
    cache.set(model, data);
  }
  const { functions, variables, elements, scopes, supported } = data;
  if (!line) {
    const count = model.getLineCount(),
      size = Array.from(model.getValue()).length;
    const base = zh
      ? file + '，共 ' + count + ' 行，' + size + ' 个字符'
      : file + ', ' + count + ' lines, ' + size + ' characters';
    if (!supported) return base;
    return (
      base +
      (elements
        ? zh
          ? '，' + elements + ' 个元素'
          : ', ' + elements + ' elements'
        : '') +
      (zh
        ? '，' + functions + ' 个函数，' + variables + ' 个变量'
        : ', ' + functions + ' functions, ' + variables + ' variables')
    );
  }
  const content = model.getLineContent(line);
  const column = model.getLineFirstNonWhitespaceColumn(line) || 1;
  const at = model.getOffsetAt({ lineNumber: line, column });
  const depth = Array.from(content.slice(0, column - 1)).reduce(
    (n, c) =>
      c === '\t'
        ? n + model.getOptions().tabSize - (n % model.getOptions().tabSize)
        : n + 1,
    0
  );
  const path = scopes
    .filter(s => s.from <= at && at < s.to)
    .map(s => s.name[zh ? 1 : 0]);
  const size = Array.from(content).length;
  return [
    zh
      ? '第 ' + line + ' 行，缩进 ' + depth + ' 列，' + size + ' 个字符'
      : 'Line ' +
        line +
        ', indent ' +
        depth +
        ' columns, ' +
        size +
        ' characters',
    ...path
  ].join(', ');
}
