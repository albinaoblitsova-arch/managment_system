import { StrictMode } from 'react';

import { MantineProvider } from '@mantine/core';
import { DatesProvider } from '@mantine/dates';

import * as Sentry from '@sentry/react';
import { SnackbarProvider } from 'notistack';
import { createRoot } from 'react-dom/client';

import { appStarted } from '~/store/shared/app-started';
import { closeSnackbarAction } from '~/store/shared/notistack/lib';

import { ErrorBoundary } from '~/components/ErrorBoundary';

import { mantineTheme } from '~/styles/mantine-theme/mantine-theme';

import { App } from './App';

import '@mantine/core/styles.layer.css';
import '@mantine/dates/styles.layer.css';
import '@mantine/tiptap/styles.layer.css';
import './global.css';

import 'dayjs/locale/ru';

if (import.meta.env.VITE_SENTRY_DSN) {
    Sentry.init({
        dsn: import.meta.env.VITE_SENTRY_DSN,
        release: import.meta.env.VITE_APP_VERSION,
        debug: import.meta.env.VITE_SENTRY_DEBUG === 'true',
        tracesSampleRate: Number(import.meta.env.VITE_SENTRY_TRACES_SAMPLE_RATE),
        replaysSessionSampleRate: Number(import.meta.env.VITE_SENTRY_REPLAYS_SESSION_SAMPLE_RATE),
        replaysOnErrorSampleRate: Number(import.meta.env.VITE_SENTRY_REPLAYS_ON_ERROR_SAMPLE_RATE),
        normalizeDepth: 10,
        integrations: [
            Sentry.browserTracingIntegration(),
            Sentry.replayIntegration({
                stickySession: false,
                maskAllInputs: false,
                maskAllText: false,
            }),
        ],
    });
}

const root = document.getElementById('root');
if (root !== null) {
    appStarted();
    createRoot(root).render(
        <ErrorBoundary>
            <StrictMode>
                <MantineProvider theme={mantineTheme}>
                    <DatesProvider settings={{ locale: 'ru', firstDayOfWeek: 1 }}>
                        <SnackbarProvider
                            maxSnack={3}
                            anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                            autoHideDuration={3000}
                            preventDuplicate
                            action={closeSnackbarAction}
                        >
                            <App />
                        </SnackbarProvider>
                    </DatesProvider>
                </MantineProvider>
            </StrictMode>
        </ErrorBoundary>,
    );
}
