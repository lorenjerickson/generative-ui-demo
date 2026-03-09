import type { Config } from "tailwindcss";
import { getTailwindConfig } from "@repo/config";

const sharedConfig = getTailwindConfig();

const config: Config = {
  content: ["./src/**/*.{ts,tsx}", "../../apps/*/app/**/*.{ts,tsx}"],
  theme: {
    ...sharedConfig.theme,
  },
  plugins: [],
};

export default config;
