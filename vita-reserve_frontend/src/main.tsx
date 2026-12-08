import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { MantineProvider } from "@mantine/core";
import { Notifications } from "@mantine/notifications";

import { ApiProvider } from "./api/ApiContext.tsx";
import App from './App.tsx'

import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/notifications/styles.css';

createRoot(document.getElementById('root')!).render(
    <StrictMode>
	    <MantineProvider>
            <ApiProvider>
	            <Notifications />
                <App />
            </ApiProvider>
        </MantineProvider>
    </StrictMode>,
)
