/**
 * Compile-time exhaustiveness guard for discriminated unions.
 *
 * Call it from the `default` branch of a `switch` over a union: when every
 * member is handled, `x` narrows to `never` and the call type-checks. Add a new
 * union member without a matching `case` and the call site stops compiling —
 * the bug surfaces at build time, not in production. Throwing covers the runtime
 * case where an unexpected value slipped past the type system (e.g. across a
 * deserialization boundary).
 */
export function assertUnreachable(x: never): never {
  throw new Error(`Unreachable: unexpected value ${JSON.stringify(x)}`);
}
