// Fixtures for TS004 with variable params and TS010 with `unknown` declared types
import { db } from "../db";
import { Money } from "./money";

declare const minAge: number;
declare const emailPattern: string;
declare const maybeName: string | null;
declare const maybeAge: number | undefined;
declare const ageAsText: string;
declare const untyped: unknown;
declare const anything: any;
declare const payload: string;
type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
declare const jsonValue: Json;
declare const jsonValues: Json[];
declare const nestedDocs: { a: number }[][];
declare const published: "published";
declare const draftOrArchived: "draft" | "archived";
declare const anyStatus: string;
type OrderStatus = "draft" | "published";
declare const aliasedStatus: OrderStatus;
enum StatusEnum { Draft = "draft", Archived = "archived" }
declare const tsEnumStatus: StatusEnum;
declare const brandedAge: number & { __brand: "Age" };
declare const templated: `user-${string}`;
declare const ages: number[];
declare const maybeAges: (number | null)[];
declare const readonlyAges: readonly number[];
declare const when: Date;
declare const whens: Date[];
declare const tupleParams: [number, string];
// Generic like Buffer in @types/node 22+
declare class Buffer<T = ArrayBufferLike> { private readonly storage: T; }
declare const bytes: Buffer;
declare const byteArray: Uint8Array;
declare const isoDate: string;
declare const bigId: bigint;
declare const money: Money;
declare const maybeAgesOrNothing: number[] | undefined;
declare const formatted: { toPostgres: () => string; rawType: true };

export const numberVariable = db.one<{ id: string }>("SELECT id FROM users WHERE age > $1", [minAge]);
export const stringVariable = db.one<{ id: string }>("SELECT id FROM users WHERE email LIKE $1", [emailPattern]);
export const nullableVariable = db.one<{ id: string }>("SELECT id FROM users WHERE name = $1", [maybeName]);
export const optionalVariable = db.one<{ id: string }>("SELECT id FROM users WHERE age > $1", [maybeAge]);
export const mixedVariableAndLiteral = db.one<{ id: string }>("SELECT id FROM users WHERE age > $1 AND email LIKE $2", [minAge, "%@example.com"]);
export const castParams = db.one<{ id: string }>("SELECT id FROM users WHERE age > $1", [minAge] as number[]);
export const satisfiesParams = db.one<{ id: string }>("SELECT id FROM users WHERE age > $1", [minAge] satisfies number[]);
export const castParamsWrongType = db.one<{ id: string }>("SELECT id FROM users WHERE age = $1", [ageAsText] as string[]);
export const castParamsToAny = db.one<{ id: string }>("SELECT id FROM users WHERE age = $1", [ageAsText] as any);
export const anyVariable = db.one<{ id: string }>("SELECT id FROM users WHERE age > $1", [anything]);
export const stringVariableForInt = db.one<{ id: string }>("SELECT id FROM users WHERE age = $1", [ageAsText]);
export const stringForJson = db.one<{ id: number }>("SELECT id FROM type_showcase WHERE jsonb_col = $1::jsonb", [payload]);
export const recursiveJsonValue = db.one<{ id: number }>("SELECT id FROM type_showcase WHERE jsonb_col = $1", [jsonValue]);
export const recursiveJsonInOtherCall = new Map<string, Json[]>().set("key", [jsonValue]);
export const recursiveJsonArrayForJsonbArray = db.one<{ id: number }>("SELECT id FROM type_showcase WHERE jsonb_col = ANY($1::jsonb[])", [jsonValues]);
export const nestedArrayForJsonbArray = db.one<{ id: number }>("SELECT id FROM type_showcase WHERE jsonb_col = ANY($1::jsonb[])", [nestedDocs]);
export const literalForEnum = db.one<{ id: number }>("SELECT id FROM orders WHERE status = $1", [published]);
export const literalUnionForEnum = db.one<{ id: number }>("SELECT id FROM orders WHERE status = $1", [draftOrArchived]);
export const inlineLiteralForEnum = db.one<{ id: number }>("SELECT id FROM orders WHERE status = $1", ["draft"]);
export const stringForEnum = db.one<{ id: number }>("SELECT id FROM orders WHERE status = $1", [anyStatus]);
export const negativeLiteral = db.one<{ id: string }>("SELECT id FROM users WHERE age > $1", [-5]);
export const decimalLiteral = db.one<{ id: number }>("SELECT id FROM type_showcase WHERE double_num > $1", [1.5]);
export const pipeInStringLiteral = db.one<{ id: string }>("SELECT id FROM users WHERE email LIKE $1", ["%a|b%"]);
export const inlineNull = db.one<{ id: string }>("SELECT id FROM users WHERE name = $1", [null]);
export const inlineUndefined = db.one<{ id: string }>("SELECT id FROM users WHERE name = $1", [undefined]);
export const aliasForEnum = db.one<{ id: number }>("SELECT id FROM orders WHERE status = $1", [aliasedStatus]);
export const tsEnumForEnum = db.one<{ id: number }>("SELECT id FROM orders WHERE status = $1", [tsEnumStatus]);
export const brandedNumber = db.one<{ id: string }>("SELECT id FROM users WHERE age > $1", [brandedAge]);
export function genericNumber<T extends number>(value: T) {
  return db.one<{ id: string }>("SELECT id FROM users WHERE age > $1", [value]);
}
export function genericStringForInt<T extends string>(value: T) {
  return db.one<{ id: string }>("SELECT id FROM users WHERE age = $1", [value]);
}
export const templateLiteral = db.one<{ id: string }>("SELECT id FROM users WHERE email = $1", [templated]);
export const numberArray = db.one<{ id: number }>("SELECT id FROM type_showcase WHERE int_array = $1", [ages]);
export const nullableNumberArray = db.one<{ id: number }>("SELECT id FROM type_showcase WHERE int_array = $1", [maybeAges]);
export const readonlyNumberArray = db.one<{ id: number }>("SELECT id FROM type_showcase WHERE int_array = $1", [readonlyAges]);
export const dateVariable = db.one<{ id: string }>("SELECT id FROM users WHERE created_at > $1", [when]);
export const dateArrayForTimestamptzArray = db.one<{ x: boolean | null }>("SELECT now() = ANY($1::timestamptz[]) AS x", [whens]);
export const tupleVariable = db.one<{ id: string }>("SELECT id FROM users WHERE age > $1 AND email = $2", tupleParams);
export const asConstTuple = db.one<{ id: string }>("SELECT id FROM users WHERE age > $1", [18] as const);
export const spreadParams = db.one<{ id: string }>("SELECT id FROM users WHERE age > $1", [...ages]);
export const numberForTimestamptzArray = db.one<{ x: boolean | null }>("SELECT now() = ANY($1::timestamptz[]) AS x", [42]);
export const stringArrayForIntArray = db.one<{ id: number }>("SELECT id FROM type_showcase WHERE int_array = $1", [["a"]]);
export const numberForBigint = db.one<{ id: number }>("SELECT id FROM type_showcase WHERE big_int = $1", [minAge]);
export const bigintForBigint = db.one<{ id: number }>("SELECT id FROM type_showcase WHERE big_int = $1", [bigId]);
export const numberForNumeric = db.one<{ id: number }>("SELECT id FROM type_showcase WHERE numeric_val = $1", [1.5]);
export const stringForTimestamptz = db.one<{ id: number }>("SELECT id FROM type_showcase WHERE timestamptz_col > $1", [isoDate]);
export const isoLiteralForDate = db.one<{ id: number }>("SELECT id FROM type_showcase WHERE date_col = $1", ["2026-01-01"]);
export const stringArrayForTimestamptzArray = db.one<{ x: boolean | null }>("SELECT now() = ANY($1::timestamptz[]) AS x", [[isoDate]]);
export const genericBufferForBytea = db.one<{ id: number }>("SELECT id FROM type_showcase WHERE bytes = $1", [bytes]);
export const uint8ArrayForBytea = db.one<{ id: number }>("SELECT id FROM type_showcase WHERE bytes = $1", [byteArray]);
export const emptyArrayLiteral = db.one<{ id: number }>("SELECT id FROM type_showcase WHERE int_array = $1", [[]]);
export const emptyArrayFallback = db.one<{ id: number }>("SELECT id FROM type_showcase WHERE int_array = $1", [maybeAgesOrNothing ?? []]);
export const customTypeFormatting = db.one<{ id: number }>("SELECT id FROM type_showcase WHERE regular_int = $1", [formatted]);
export const importedClassForNumeric = db.one<{ id: number }>("SELECT id FROM type_showcase WHERE numeric_val = $1", [money]);
export const stringLiteralForInt = db.one<{ id: number }>("SELECT id FROM type_showcase WHERE regular_int = $1", ["5"]);
export const numberForUuid = db.one<{ id: number }>("SELECT id FROM type_showcase WHERE uuid_col = $1", [minAge]);
export const unknownVariable = db.one<{ id: string }>("SELECT id FROM users WHERE age = $1", [untyped]);

export const nullableJsonAsUnknown = db.one<{ json_col: unknown }>("SELECT json_col FROM type_showcase WHERE id = $1", [1]);
export const nullableJsonAsUnknownOrNull = db.one<{ json_col: unknown | null }>("SELECT json_col FROM type_showcase WHERE id = $1", [1]);
export const nullableJsonAsAny = db.one<{ json_col: any }>("SELECT json_col FROM type_showcase WHERE id = $1", [1]);
export const nonNullJsonAsUnknown = db.one<{ jsonb_col: unknown }>("SELECT jsonb_col FROM type_showcase WHERE id = $1", [1]);
export const nullableJsonAsObject = db.one<{ json_col: Record<string, unknown> | null }>("SELECT json_col FROM type_showcase WHERE id = $1", [1]);
