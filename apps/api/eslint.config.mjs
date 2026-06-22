import { nestJsConfig } from "@repo/eslint-config/nest";

/** @type {import("eslint").Linter.Config[]} */
export default [
  ...nestJsConfig,
  {
    languageOptions: {
      parserOptions: {
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  // TypeORM-generated migrations keep the CLI's own formatting.
  { ignores: ["src/migrations/**"] },
];
