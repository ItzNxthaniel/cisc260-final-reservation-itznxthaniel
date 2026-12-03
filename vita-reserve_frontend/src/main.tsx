import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MantineProvider } from "@mantine/core";
import { ApiProvider } from "./contexts/ApiContext.tsx";
import App from './App.tsx'
import '@mantine/core/styles.css';

createRoot(document.getElementById('root')!).render(
    <StrictMode>
	    <MantineProvider>
            <ApiProvider>
                <App />
            </ApiProvider>
        </MantineProvider>
    </StrictMode>,
)
