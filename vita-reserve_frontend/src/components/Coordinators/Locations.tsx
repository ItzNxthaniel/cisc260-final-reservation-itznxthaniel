import { vitaApi } from "../../api/vitaApi.ts";
import { useApiQuery } from "../../api/useApiQuery.ts";
import { Button, Group, Stack, Table, Title, Text, Anchor, TextInput, NumberInput, Loader, Modal } from "@mantine/core";
import { useDisclosure } from '@mantine/hooks';
import { type Dispatch, type SetStateAction, useEffect, useState } from "react";
import type { Location, NewLocationPayload, Coordinator } from "../../types.ts";
import type { ActiveScreen } from "./CoordinatorWizard.tsx";

interface LocationsProps {
	coordinator: Coordinator;
    setActiveScreen: Dispatch<SetStateAction<ActiveScreen>>;
}

const INITIAL_NEW_LOCATION: NewLocationPayload = {
    name: '',
    capacity: 0,
	zip_code: ''
};

export default function Locations({
    coordinator,
	setActiveScreen
}: LocationsProps) {
	const { data: fetchedLocations } = useApiQuery(() => vitaApi.getLocations());
	const [ locations, setLocations ] = useState<Location[]>([]);
    const [ selectedLocation, setSelectedLocation] = useState<Location | null>(null);
	const [ view, setView ] = useState<'locations' | 'addLocation' | 'managingLocation'>('locations');
	const [ newLocation, setNewLocation ] = useState<NewLocationPayload>(INITIAL_NEW_LOCATION);
	const [ isLoading, setLoading ] = useState<boolean>(false);
	const [ opened, { open, close } ] = useDisclosure(false);

	const handleNewLocation = async () => {
		setLoading(true);
		const location = await vitaApi.newLocation(newLocation);

		if (location) {
			setLocations((prev) => [...prev, location]);

			setView('locations');
			setLoading(false);
		} else {
			setLoading(false);
		}

		setNewLocation(INITIAL_NEW_LOCATION);
	}

	useEffect(() => {
		if (fetchedLocations) {
			setLocations(fetchedLocations);
		}
	}, [fetchedLocations]);

    useEffect(() => {
        if (!coordinator.all_locations && locations?.length === 1) {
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

	if (isLoading) {
		return (
			<Loader
				ta="center"
				color="#202020"
			/>
		)
	}

    if (selectedLocation) {
        return (
	        <Stack gap="md" w="100%">
	            <Group>
	                <Title order={3}>Managing <Text span inherit c="#1F32C4">{selectedLocation.name}</Text></Title>
	                {coordinator.all_locations && (
						<>
							<Modal size="lg" opened={opened} onClose={close} title="Confirmation" centered>
								<Stack gap="sm">
									<Title order={4}>Are you sure you want to delete <Text span inherit c="#1F32C4">{selectedLocation.name}</Text></Title>
									<Group w="100%" justify="flex-end">
										<Button variant="filled" bg="red" onClick={async () => {
											let locationId = selectedLocation.id;
											let success = await vitaApi.deleteLocation(locationId);

											if (success) {
												setLocations((prev) => prev.filter((location) => location.id !== locationId));
											}
											setSelectedLocation(null);
											close();
										}}>
											Yes, Delete
										</Button>
										<Button variant="default" onClick={close}>
											No, Cancel
										</Button>
									</Group>
								</Stack>

							</Modal>

							<Button variant="default" c="red" onClick={open}>
								Delete Location
							</Button>
						</>
	                )}
	                <Button variant="default" onClick={() => handleBackToAllLocations()}>
	                    { !coordinator.all_locations && locations?.length === 1 ? 'Back to Dashboard' : 'Back to All Locations' }
	                </Button>
	            </Group>

	            <Text c="dimmed">Default Capacity: {selectedLocation.capacity}</Text>
	        </Stack>

        )
    }

	return (
		<>
			{ view === "locations" && (
				<>
					<Group justify="space-between">
						<Title order={3}>Your manageable locations:</Title>

						{ coordinator.all_locations &&
						    <Button
                                variant="default"
                                c="green"
                                onClick={() => setView('addLocation')}
                                style={{cursor: 'pointer'}}
                            >
                                Add Location
                            </Button>
						}

						<Button
							variant="default"
							onClick={() => setActiveScreen('main')}
							style={{cursor: 'pointer'}}
						>
							Back to Dashboard
						</Button>
					</Group>

					{locations?.length === 0 ? (
						<Text ta="center">No Locations, try{' '}
							<Anchor
								component="button"
								type="button"
								onClick={() => setView("addLocation")}
								style={{cursor: 'pointer'}}
							>
								adding one
							</Anchor>
							.
						</Text>
					) : (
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
					)}
				</>
			)}

			{view === "addLocation" && (
				<>
					<Stack>
						<Title order={3}>Add a new location:</Title>

						<Group>
							<TextInput
								label="Location Name"
								withAsterisk
								placeholder="Location Name"
								value={newLocation.name}
								onChange={(event) =>
									setNewLocation((prev) =>
										({ ...prev, name: event.currentTarget.value }))
								}
							/>

							<TextInput
								label="Location Zip Code"
								withAsterisk
								placeholder="13820"
								value={newLocation.zip_code}
								onChange={(event) =>
									setNewLocation((prev) =>
										({ ...prev, zip_code: event.currentTarget.value }))
								}
							/>

							<NumberInput
								label="Default Capacity"
								withAsterisk
								placeholder="8"
								min={1}
								allowDecimal={false}
								value={newLocation.capacity}
								onChange={(value) => {
									setNewLocation((prev) => ({
										...prev,
										capacity: typeof value === 'number' ? value : 0,
									}))
								}}
							/>
						</Group>

						<Button variant="default" c="red" onClick={() => setView('locations')}>
							Go Back
						</Button>

						<Button
							onClick={handleNewLocation}
							disabled={newLocation.name.length === 0 || newLocation.capacity === 0}
						>
							Continue
						</Button>

					</Stack>
				</>
			)}
		</>
	)
}