import { defineConfig, loadEnv } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';

/** Dev-only: real hostname for URLs when server.host is 0.0.0.0 (browsers reject 0.0.0.0). */
function normalizeDevOrigin(raw) {
    const fallback = 'http://localhost:5173';
    if (!raw || !String(raw).trim()) return fallback;
    try {
        const u = new URL(String(raw).trim());
        if (u.hostname === '0.0.0.0') {
            u.hostname = 'localhost';
        }
        if (!u.port) u.port = '5173';
        return u.origin;
    } catch {
        return fallback;
    }
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    const devOrigin = normalizeDevOrigin(env.VITE_DEV_SERVER_URL);

    let hmrHost = 'localhost';
    let hmrPort = 5173;
    try {
        const u = new URL(devOrigin);
        hmrHost = u.hostname;
        if (u.port) hmrPort = parseInt(u.port, 10);
    } catch {
        /* keep defaults */
    }
    if (env.VITE_HMR_HOST) {
        hmrHost = env.VITE_HMR_HOST;
    }
    if (env.VITE_HMR_CLIENT_PORT) {
        hmrPort = parseInt(env.VITE_HMR_CLIENT_PORT, 10);
    }

    return {
        plugins: [
            laravel({
                input: ['resources/css/app.css', 'resources/js/app.jsx'],
                refresh: true,
            }),
            react(),
        ],
        server: {
            host: '0.0.0.0',
            port: 5173,
            strictPort: true,
            origin: devOrigin,
            cors: true,
            hmr: {
                host: hmrHost,
                port: hmrPort,
                clientPort: hmrPort,
            },
            watch: {
                usePolling: true,
            },
        },
    };
});
