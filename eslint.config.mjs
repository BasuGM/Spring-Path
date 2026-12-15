import next from "eslint-config-next/core-web-vitals";
const config = [...next, { ignores: ["out/**", ".next/**", "qa/**"] }];
export default config;
