import {Center, Text, Loader, Anchor, Group, AppShell, Title, Stack, Container, Button} from "@mantine/core";
import { useEffect } from "react";
import { useApi } from "../api/ApiContext.tsx";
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
			<Loader color="#1F32C4" />
		</Center>
	)

	if (!loadingAuth && !coordinator.all_locations && coordinator.locations.length === 0) return (
		<Center mih="100vh">
			<Stack justify="center" align="center" gap="md">
				<Title ta="center">You came to the right place...</Title>
				<Text ta="center">At the wrong time.</Text>
				<Button variant="default" w="50%" onClick={() => window.location.href = "/"}>
					Go Back Home
				</Button>
			</Stack>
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
                            <Title order={1}>{welcome_message}, <Text span inherit c="#1F32C4">{coordinator.name}</Text>!</Title>
                            {/* TODO: CALL API TO GET APPOINTMENTS. */}
                            <Text>There are <Text span fw={600} c="#1F32C4">0</Text> appointments coming up today.</Text>
                        </Stack>

                        <CoordinatorWizard coordinator={coordinator} />
                    </Stack>
                </Container>
            </AppShell.Main>
        </AppShell>
    )
}