import * as process from 'node:process';

import { sentryVitePlugin } from '@sentry/vite-plugin';
import react from '@vitejs/plugin-react-swc';
import { defineConfig, loadEnv } from 'vite';
import { checker } from 'vite-plugin-checker';
import svgr from 'vite-plugin-svgr';

import packageJson from './package.json';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    const proxyTarget = env.BACKEND_ENDPOINT ?? 'https://tasks.t.feip.dev';

    const now = new Date().toISOString();
    const date = now.split('T')[0] ?? now;
    const appVersion = `${packageJson.version}-${env.CI_COMMIT_SHORT_SHA ?? 'unknown'}-${date}`;

    console.info('Proxying /graphql to', proxyTarget, mode);

    return {
        plugins: [
            react(),
            svgr(),
            checker({
                typescript: true,
            }),
            mode === 'production' &&
                sentryVitePlugin({
                    release: { name: appVersion },
                    authToken: env.SENTRY_AUTH_TOKEN,
                    project: env.SENTRY_PROJECT,
                    org: env.SENTRY_ORG,
                    url: env.SENTRY_URL,
                }),
        ],
        resolve: {
            alias: {
                '~': '/src',
            },
        },
        server: {
            host: '0.0.0.0',
            port: 8000,
            proxy: {
                '/graphql': {
                    target: proxyTarget,
                    changeOrigin: true,
                },
            },
        },
        build: {
            outDir: 'dist',
            sourcemap: true,
        },
        define: {
            'import.meta.env.VITE_APP_VERSION': JSON.stringify(appVersion),
            'import.meta.env.VITE_SENTRY_DSN': JSON.stringify(env.SENTRY_DSN),
            'import.meta.env.VITE_SENTRY_DEBUG': JSON.stringify(env.SENTRY_DEBUG),
            'import.meta.env.VITE_SENTRY_TRACES_SAMPLE_RATE': JSON.stringify(
                env.SENTRY_TRACES_SAMPLE_RATE,
            ),
            'import.meta.env.VITE_SENTRY_REPLAYS_SESSION_SAMPLE_RATE': JSON.stringify(
                env.VITE_SENTRY_REPLAYS_SESSION_SAMPLE_RATE,
            ),
            'import.meta.env.VITE_SENTRY_REPLAYS_ON_ERROR_SAMPLE_RATE': JSON.stringify(
                env.VITE_SENTRY_REPLAYS_ON_ERROR_SAMPLE_RATE,
            ),
        },
        css: {
            modules: {
                // Change `__` underscores to `--` dashes
                // for double-click selection of class part from devtools
                generateScopedName:
                    mode === 'development' ? '[name]--[local]--[hash:base64:5]' : '[hash:base64:5]',
            },
            preprocessorOptions: {
                scss: {
                    api: 'modern-compiler', // or "modern"
                    loadPaths: ['.'],
                },
            },
        },
    };
});
