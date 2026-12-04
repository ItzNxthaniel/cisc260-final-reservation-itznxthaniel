import { useState } from "react";
import {Group, Paper, Stack, Title, Text} from "@mantine/core";
import {type Coordinator} from "../../api/ApiContext.tsx";
import {useApiQuery} from "../../api/useApiQuery.ts";
import {vitaApi} from "../../api/vitaApi.ts";

type ActiveScreen = 'main' | 'appointments' | 'locations' | 'coordinators';

interface CoordinatorWizardProps {
    coordinator: Coordinator;
}

export default function CoordinatorWizard({
    coordinator,
}: CoordinatorWizardProps) {
    const [activeScreen, setActiveScreen] = useState<ActiveScreen>('main');
    const { data: appointmentsCount } = useApiQuery(() => vitaApi.getCount('appointments'));
    const { data: locationsCount } = useApiQuery(() => vitaApi.getCount('appointments'));
    let { data: coordinatorsCount, error } = useApiQuery(
        () => (coordinator.all_locations ? vitaApi.getCount('coordinators') : Promise.resolve(0)),
        [coordinator.all_locations]
    );

    console.log('coordinatorCount: ', coordinatorsCount, error)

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
}