import { Group, Paper, Stack, Title, Text } from "@mantine/core";
import { useState } from "react";
import type { Coordinator } from "../../types.ts";
import Coordinators from "./Coordinators.tsx";
import Locations from "./Locations";
import { useApiQuery } from "../../api/useApiQuery.ts";
import { vitaApi } from "../../api/vitaApi.ts";

export type ActiveScreen = 'main' | 'appointments' | 'locations' | 'coordinators';

interface CoordinatorWizardProps {
    coordinator: Coordinator;
}

export default function CoordinatorWizard({
    coordinator,
}: CoordinatorWizardProps) {
    const [activeScreen, setActiveScreen] = useState<ActiveScreen>('main');
    const { data: appointmentsCount } = useApiQuery(
		() => (activeScreen === "main" ? vitaApi.getCount('appointments') : Promise.resolve(0)),
	    [activeScreen]
    );
    const { data: locationsCount } = useApiQuery(
		() => (activeScreen === "main" ? vitaApi.getCount('locations') : Promise.resolve(0)),
		[activeScreen]
    );
    let { data: coordinatorsCount } = useApiQuery(
        () => (activeScreen === "main" && coordinator.all_locations ? vitaApi.getCount('coordinators') : Promise.resolve(0)),
        [activeScreen, coordinator.all_locations]
    );

    if (activeScreen === 'main') {
        return (
            <Group w="100%">
                <Paper shadow="xs" p="md" withBorder
                       onClick={() => setActiveScreen('appointments')}
                       style={{cursor: 'pointer'}}
                >
                    <Stack w="15vw" gap="0px">
                        <Title order={4}>Appointment Viewer</Title>
                        <Group gap="3px">
                            <Title order={5}>{appointmentsCount ?? "..."}</Title>
                            <Text>Scheduled Appointments</Text>
                        </Group>

                    </Stack>
                </Paper>

                <Paper shadow="xs" p="md" withBorder
                       onClick={() => setActiveScreen('locations')}
                       style={{cursor: 'pointer'}}
                >
                    <Stack w="15vw" gap="0px">
                        <Title order={4}>Manage Location</Title>
                        <Group gap="3px">
                            <Title order={5}>{locationsCount ?? "..."}</Title>
                            <Text>Manageable Locations</Text>
                        </Group>
                    </Stack>
                </Paper>

                {coordinator.all_locations && (
                    <Paper shadow="xs" p="md" withBorder
                           onClick={() => setActiveScreen('coordinators')}
                           style={{cursor: 'pointer'}}
                    >
                        <Stack w="15vw" gap="0px">
                            <Title order={4}>Manage Coordinators</Title>
                            <Group gap="3px">
                                <Title order={5}>{coordinatorsCount ?? "..."}</Title>
                                <Text>Coordinators</Text>
                            </Group>
                        </Stack>
                    </Paper>
                )}
            </Group>
        );
    }

    if (activeScreen === 'locations') {
        return <Locations coordinator={coordinator} setActiveScreen={setActiveScreen}/>;
    }

	if (activeScreen === 'coordinators') {
		return <Coordinators setActiveScreen={setActiveScreen}/>;
	}
}