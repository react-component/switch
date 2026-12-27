/** @jest-environment node */
import path from 'node:path';
import ts from 'typescript';

it('accepts forwarded button attributes with exact optional properties', () => {
  const program = ts.createProgram([path.join(__dirname, 'buttonAttributes.tsx')], {
    strict: true,
    exactOptionalPropertyTypes: true,
    noEmit: true,
    skipLibCheck: true,
    jsx: ts.JsxEmit.React,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2022,
    types: [],
  });
  const errors = ts.getPreEmitDiagnostics(program);
  expect(errors.map((error) => ts.flattenDiagnosticMessageText(error.messageText, '\n'))).toEqual(
    [],
  );
});
