import {Center, Text, Loader, Anchor, Group, AppShell, Title, Stack, Container} from "@mantine/core";
import {useEffect} from "react";
import { useApi } from "../api/ApiContext.tsx";
import { Link } from "react-router";
import { CoordinatorWizard } from "./Coordinators";

export default function CoordinatorDash() {
	const { coordinator, loadingAuth } = useApi();

    useEffect(() => {
        document.title = "Site Coordinator | VITA Reservation"

	    if (!loadingAuth && !coordinator) {
		    window.location.href = "/api/auth/login";
	    }
	}, [loadingAuth, coordinator]);



	if (loadingAuth || !coordinator) return (
		<Center mih="85vh">
			<Loader color="#202020" />
		</Center>
	)

	let welcome_message = null;
	const date = new Date().getHours()
	if (date < 12) welcome_message = "Good Morning";
	else if (date >= 12 && date < 18) welcome_message = "Good Afternoon";
	else welcome_message = "Good Evening";

    return (
        <AppShell header={{height: 60}}>
            <AppShell.Header>
                <Group h="100%" px="md" justify="space-between">
                    <Text>Site Coordinator Dashboard</Text>
                    <Anchor href="/api/auth/logout" size="sm" c="dimmed">
                        Logout
                    </Anchor>
                </Group>
            </AppShell.Header>

            <AppShell.Main>
                <Container size="xl" py="xl">
                    <Stack h="calc(100vh - 60px - 64px)" justify="center" align="flex-start">
                        <Stack dir="column" gap="0px">
                            <Title order={1}>{welcome_message}, <Text span inherit c="#002b5c">{coordinator.name}</Text>!</Title>
                            {/* TODO: CALL API TO GET APPOINTMENTS. */}
                            <Text>There are <Text span fw={600} c="#002b5c">0</Text> appointments coming up today.</Text>
                        </Stack>

                        <CoordinatorWizard coordinator={coordinator} />
                    </Stack>
                </Container>
            </AppShell.Main>
        </AppShell>
    )
}