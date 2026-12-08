import { Anchor, AppShell, Center, Group, Text } from "@mantine/core";
import { Link } from "react-router";

export default function IRSFeed() {
	return (
		<AppShell header={{height: "60px"}} footer={{height: "50px"}}>
			<AppShell.Header>
				<Group h="100%" px="md" justify="space-between">
					<Group gap="lg">
						<Anchor fw={600} underline="hover" href="/">
							Booking
						</Anchor>

						<Anchor href="/irs_feed" c="dimmed" size="sm">
							IRS Feed
						</Anchor>
					</Group>

					<Anchor component={Link} to="/coordinator" size="sm" c="dimmed">
						Site Coordinators: Login Here
					</Anchor>
				</Group>
			</AppShell.Header>

			<AppShell.Main>
				<Center h="calc(100vh - 60px - 50px)">

				</Center>
			</AppShell.Main>

			<AppShell.Footer h="50px">
				<Center h="50px">
					<Text size="sm" c="dimmed">
						Built by Nathaniel Moratto
					</Text>
				</Center>
			</AppShell.Footer>
		</AppShell>
	)
}