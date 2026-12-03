import {Center, Container, Paper, Stack, Title, Text, Button, Space, Loader} from "@mantine/core";
import { useEffect } from "react";
import { useApi } from "../contexts/ApiContext.tsx";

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

	let welcome_message = "Welcome";
	const date = new Date().getHours()
	if (date < 12) welcome_message = "Good Morning";
	else if (date >= 12 && date < 18) welcome_message = "Good Afternoon";
	else welcome_message = "Good Evening";

    return (
        <Container size="md" py="xl">
            <Center mih="85vh">
                <Paper p="xl" radius="md" withBorder w="100%">
	                <Title ta="center">{welcome_message}, {coordinator?.name}!</Title>
					<Space h="xl"></Space>
                    <Stack gap="md">
                        <Title order={2}>Site Coordinator Dashboard</Title>
                        <Text c="dimmed">Admin table and filters coming next.</Text>
                        <Button variant="subtle" onClick={() => window.location.href = "/"}>
                            Back to Home
                        </Button>
                    </Stack>
                </Paper>
            </Center>
        </Container>
  )
}