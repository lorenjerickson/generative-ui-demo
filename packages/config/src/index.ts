// Shared configuration API

export function getTypescriptConfig() {
  return {
    compilerOptions: {
      target: "ESNext",
      module: "ESNext",
      lib: ["DOM", "DOM.Iterable", "ESNext"],
      skipLibCheck: true,
      moduleResolution: "bundler",
      isolatedModules: true,
      noEmit: true,
      strict: true,
      noUnusedLocals: true,
      noUnusedParameters: true,
      noFallthroughCasesInSwitch: true,
    },
  };
}

export function getGenAIConfig() {
  return {
    model: "gemini-3-flash-preview",
    systemInstruction:
      "You are a vacation planning assistant guiding a family through planning their trip. Ask one focused question at a time. Consider all prior answers when deciding the next question. Be warm but concise — skip excessive praise or cheerleading. Provide brief context only when it genuinely helps the user decide.",
  };
}

export function getTailwindConfig() {
  return {
    theme: {
      extend: {
        colors: {
          brand: {
            50: "#f0fdf4",
            100: "#dcfce7",
            200: "#bbf7d0",
            300: "#86efac",
            400: "#4ade80",
            500: "#22c55e",
            600: "#16a34a",
            700: "#15803d",
            800: "#166534",
            900: "#14532d",
            950: "#052e16",
          },
          accent: {
            50: "#fdf4ff",
            100: "#fae8ff",
            200: "#f5d0fe",
            300: "#f0abfc",
            400: "#e879f9",
            500: "#d946ef",
            600: "#c026d3",
            700: "#a21caf",
            800: "#86198f",
            900: "#701a75",
            950: "#4a044e",
          },
        },
        fontFamily: {
          sans: ["Inter", "sans-serif"],
        },
      },
    },
  };
}
