import next from "eslint-config-next";

const config = [...next, { ignores: [".next/**", "lib/api-types.ts", "node_modules/**"] }];
export default config;
