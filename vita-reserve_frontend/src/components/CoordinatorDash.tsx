import {
    Center,
    Container,
    Paper,
    Stack,
    Title,
    Text,
    Button,
    Space,
    Loader,
    Anchor,
    Group,
    AppShellNavbar
} from "@mantine/core";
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

	let welcome_message = null;
	const date = new Date().getHours()
	if (date < 12) welcome_message = "Good Morning";
	else if (date >= 12 && date < 18) welcome_message = "Good Afternoon";
	else welcome_message = "Good Evening";

    return (
        <Container size="lg" py="sm">
            

            <Title ta="center">{welcome_message}, {coordinator.name}!</Title>
            <Title ta="center" order={2}>Site Coordinator Dashboard</Title>


            <Center mih="85vh">

                <Stack gap="5px">
                    <Button>View Appointments</Button>
                    {coordinator && (<Button>Manage Site</Button>)}
                    {coordinator.all_locations && (<Button>Manage Site Coordinators</Button>)}
                </Stack>

                <Anchor
                    component="button"
                    type="button"
                    size="sm"
                    c="dimmed"
                    mt="md"
                    pos="absolute"
                    bottom="10px"
                    onClick={() => {
                        window.location.href = "/";
                    }}
                >
                    Go back to Home
                </Anchor>
            </Center>
        </Container>
  )
}