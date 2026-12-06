import { vitaApi } from "../../api/vitaApi.ts";
import { useApiQuery } from "../../api/useApiQuery.ts";
import {Button, Group, Stack, Table, Title, Text} from "@mantine/core";
import {type Dispatch, type SetStateAction, useEffect, useState} from "react";
import type { Location } from "../../types.ts";
import type {ActiveScreen} from "./CoordinatorWizard.tsx";

interface LocationsProps {
    setActiveScreen: Dispatch<SetStateAction<ActiveScreen>>;
}

export default function Locations({
    setActiveScreen
}: LocationsProps) {
    const { data: locations } = useApiQuery(() => vitaApi.getLocations());
    const [ selectedLocation, setSelectedLocation] = useState<Location | null>(null);

    useEffect(() => {
        if (locations?.length === 1) {
            setSelectedLocation(locations[0]);
        }
    }, [locations]);

    const handleBackToAllLocations= ()=> {
        if (locations?.length === 1) {
            setActiveScreen('main');
        } else {
            setSelectedLocation(null);
        }
    }

    if (selectedLocation) {
        return (
            <Stack gap="md" w="100%">
                <Group justify="space-between">
                    <Title order={3}>Managing <Text span inherit c="#1F32C4">{selectedLocation.name}</Text></Title>
                    <Button variant="default" onClick={() => handleBackToAllLocations()}>
                        {locations?.length === 1 ? 'Back to Dashboard' : 'Back to All Locations'}
                    </Button>
                </Group>

                <Text c="dimmed">Default Capacity: {selectedLocation.capacity}</Text>
            </Stack>
        )
    }

    return (
        <>
            <Group justify="space-between">
                <Title order={3}>Your manageable locations:</Title>
                <Button variant="default" onClick={() => setActiveScreen('main')}>
                    Back to Dashboard
                </Button>
            </Group>


            <Table highlightOnHover>
                <Table.Thead>
                    <Table.Tr>
                        <Table.Th>Location Name</Table.Th>
                        <Table.Th>Default Capacity</Table.Th>
                    </Table.Tr>
                </Table.Thead>

                <Table.Tbody>
                    {locations?.map((location) => (
                        <Table.Tr
                            key={location.id}
                            onClick={() => setSelectedLocation(location)}
                            style={{ cursor: 'pointer' }}
                        >
                            <Table.Td>{location.name}</Table.Td>
                            <Table.Td>{location.capacity}</Table.Td>
                        </Table.Tr>
                    ))}
                </Table.Tbody>
            </Table>
        </>
    )
}