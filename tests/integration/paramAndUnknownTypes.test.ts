import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { DiagnosticsEngine } from '@bluedrop-learning-networks/ts-sqlx-core/diagnostics.js';
import { PGLiteAdapter } from '@bluedrop-learning-networks/ts-sqlx-core/adapters/database/pgliteAdapter.js';
import { TsMorphAdapter } from '@bluedrop-learning-networks/ts-sqlx-core/adapters/typescript/tsMorphAdapter.js';
import type { Diagnostic } from '@bluedrop-learning-networks/ts-sqlx-core/types.js';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fixturesDir = path.join(__dirname, '../fixtures');
const fixturePath = path.join(fixturesDir, 'diagnostics/param-and-unknown-types.ts');

describe('variable params and unknown declared types', () => {
  let dbAdapter: PGLiteAdapter;
  let diagnostics: Diagnostic[];
  let overrideDiagnostics: Diagnostic[];
  const source = fs.readFileSync(fixturePath, 'utf8');

  // Diagnostics whose range starts inside `export const <name> = ...;` or the first statement of `export function <name>`
  const diagnosticsFor = (name: string, from: Diagnostic[] = diagnostics) => {
    const start = source.search(new RegExp(`export (const|function) ${name}\\b`));
    expect(start).toBeGreaterThanOrEqual(0);
    const end = source.indexOf(';\n', start);
    return from
      .filter((d) => d.range.start >= start && d.range.start < end)
      .map((d) => `${d.code}: ${d.message}`);
  };

  beforeAll(async () => {
    dbAdapter = await PGLiteAdapter.create();
    await dbAdapter.executeSchema(fs.readFileSync(path.join(fixturesDir, 'schema.sql'), 'utf8'));
    const tsAdapter = new TsMorphAdapter();
    tsAdapter.loadProject(path.join(fixturesDir, 'tsconfig.json'));
    const engine = new DiagnosticsEngine(dbAdapter, tsAdapter);
    await engine.init();
    diagnostics = await engine.analyze(fixturePath);
    const overrideEngine = new DiagnosticsEngine(
      dbAdapter,
      tsAdapter,
      new Map([['numeric', { tsType: 'Money', importFrom: './money' }]]),
    );
    await overrideEngine.init();
    overrideDiagnostics = await overrideEngine.analyze(fixturePath);
  });

  afterAll(async () => {
    await dbAdapter.disconnect();
  });

  it.each([
    'numberVariable',
    'stringVariable',
    'nullableVariable',
    'optionalVariable',
    'mixedVariableAndLiteral',
    'castParams',
    'satisfiesParams',
    'castParamsToAny',
    'anyVariable',
    'stringForJson',
    'recursiveJsonValue',
    'recursiveJsonArrayForJsonbArray',
    'nestedArrayForJsonbArray',
    'literalForEnum',
    'literalUnionForEnum',
    'inlineLiteralForEnum',
    'negativeLiteral',
    'decimalLiteral',
    'pipeInStringLiteral',
    'inlineNull',
    'inlineUndefined',
    'aliasForEnum',
    'tsEnumForEnum',
    'brandedNumber',
    'genericNumber',
    'templateLiteral',
    'numberArray',
    'nullableNumberArray',
    'readonlyNumberArray',
    'dateVariable',
    'dateArrayForTimestamptzArray',
    'tupleVariable',
    'asConstTuple',
    'spreadParams',
    'numberForBigint',
    'bigintForBigint',
    'numberForNumeric',
    'stringForTimestamptz',
    'isoLiteralForDate',
    'stringArrayForTimestamptzArray',
    'genericBufferForBytea',
    'uint8ArrayForBytea',
    'emptyArrayLiteral',
    'emptyArrayFallback',
    'customTypeFormatting',
  ])(
    'accepts a variable of a matching type: %s',
    (name) => {
      expect(diagnosticsFor(name)).toEqual([]);
    },
  );

  it('rejects a variable whose type does not match the parameter', () => {
    expect(diagnosticsFor('stringVariableForInt')).toEqual([
      'TS004: Type mismatch for age: expected number, got string',
    ]);
  });

  it('checks params cast with as', () => {
    expect(diagnosticsFor('castParamsWrongType')).toEqual([
      'TS004: Type mismatch for age: expected number, got string',
    ]);
  });

  it('rejects a plain string for an enum parameter', () => {
    expect(diagnosticsFor('stringForEnum')).toEqual([
      "TS004: Type mismatch for status: expected 'draft' | 'published' | 'archived', got string",
    ]);
  });

  it('checks a generic param by its constraint', () => {
    expect(diagnosticsFor('genericStringForInt')).toEqual([
      'TS004: Type mismatch for age: expected number, got string',
    ]);
  });

  it('rejects a number for a timestamptz array', () => {
    expect(diagnosticsFor('numberForTimestamptzArray')).toEqual([
      'TS004: Type mismatch for parameter $1: expected Date[], got number',
    ]);
  });

  it('rejects a string array for an int array', () => {
    expect(diagnosticsFor('stringArrayForIntArray')).toEqual([
      'TS004: Type mismatch for int_array: expected number[], got string[]',
    ]);
  });

  it('rejects a string literal for an int parameter', () => {
    expect(diagnosticsFor('stringLiteralForInt')).toEqual([
      'TS004: Type mismatch for regular_int: expected number, got "5"',
    ]);
  });

  it('rejects a number for a uuid parameter', () => {
    expect(diagnosticsFor('numberForUuid')).toEqual([
      'TS004: Type mismatch for uuid_col: expected string, got number',
    ]);
  });

  it('names an imported class without its import path', () => {
    expect(diagnosticsFor('importedClassForNumeric')).toEqual([
      'TS004: Type mismatch for numeric_val: expected string, got Money',
    ]);
  });

  it('accepts an imported class that a type override maps the parameter to', () => {
    expect(diagnosticsFor('importedClassForNumeric', overrideDiagnostics)).toEqual([]);
  });

  it('rejects a variable typed unknown', () => {
    expect(diagnosticsFor('unknownVariable')).toEqual([
      'TS004: Type mismatch for age: expected number, got unknown',
    ]);
  });

  it.each(['nullableJsonAsUnknown', 'nullableJsonAsUnknownOrNull', 'nullableJsonAsAny', 'nonNullJsonAsUnknown'])(
    'accepts unknown or any for a json column: %s',
    (name) => {
      expect(diagnosticsFor(name)).toEqual([]);
    },
  );

  it('still rejects a narrower declared type for a json column', () => {
    expect(diagnosticsFor('nullableJsonAsObject')).toEqual([
      "TS010: property 'json_col': type mismatch — inferred 'unknown | null', declared 'Record<string, unknown> | null'",
    ]);
  });
});
