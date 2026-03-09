import type { Config } from "tailwindcss";
import { getTailwindConfig } from "@repo/config";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const sharedConfig = getTailwindConfig();

const config: Config = {
  content: [
    join(__dirname, "src/**/*.{ts,tsx}"),
    join(__dirname, "../../packages/core/src/**/*.{ts,tsx}"),
  ],
  theme: {
    ...sharedConfig.theme,
  },
  plugins: [],
};

export default config;
