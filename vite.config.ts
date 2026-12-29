import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { defineConfig, loadEnv } from "vite";
import { fileURLToPath, URL } from "node:url";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const API_HOST = env.VITE_API_HOST || "http://localhost:3001";

  const proxyOptions = {
    target: API_HOST,
    changeOrigin: true,
    secure: true,
    cookieDomainRewrite: "",
    cookiePathRewrite: "/",
  };

  return {
    plugins: [
      react(),
      babel({
        presets: [reactCompilerPreset()],
        // REMOVE NODE_MODULES AND DIST FOLDERS FROM BABEL TRANSPILE
        include: [/\.[jt]sx?$/],
        exclude: [/node_modules/, /dist/],
      }),
    ],

    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },

    server: {
      proxy: {
        "/zynauth": proxyOptions,
        "/jpmaster": proxyOptions,
        "/jpcampus": proxyOptions,
      },
    },
  };
});