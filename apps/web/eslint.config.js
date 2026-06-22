import { config } from "@repo/eslint-config/react-internal";

/** @type {import("eslint").Linter.Config[]} */
export default [
  ...config,
  // Generated API client is a build artifact - not linted.
  { ignores: ["dist/**", "api/**"] },
];
