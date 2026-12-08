import type { BulkLocation, Coordinator } from "../../../types.ts";
import { type Dispatch, type SetStateAction, useEffect, useState } from "react";
import type { ActiveScreen } from "../CoordinatorWizard.tsx";
import { useApiQuery } from "../../../api/useApiQuery.ts";
import { vitaApi } from "../../../api/vitaApi.ts";
import { useDisclosure } from "@mantine/hooks";
import { Button, Group, Title, Text, Anchor, Table } from "@mantine/core";
import LocationDetails from "./LocationDetails.tsx";
import AddLocationModal from "./AddLocationModal.tsx";

interface LocationProps {
	coordinator: Coordinator;
	setActiveScreen: Dispatch<SetStateAction<ActiveScreen>>;
}

export function addOneHour(timeStr: string): string | null {
	if (!timeStr) return null;

	const [hoursStr, minutesStr] = timeStr.split(':');
	const hours = parseInt(hoursStr);
	const minutes = parseInt(minutesStr);

	if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;

	const nextHour = (hours + 1) % 24;
	return `${nextHour.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

export default function Locations({ coordinator, setActiveScreen }: LocationProps) {
	const { data: fetchedLocations } = useApiQuery(() => vitaApi.getLocations());
	const [ locations, setLocations ] = useState<BulkLocation[]>([]);
	const [ selectedLocation, setSelectedLocation ] = useState<BulkLocation | null>(null);
	const [ addOpened, { open: openAdd, close: closeAdd } ] = useDisclosure(false);

	useEffect(() => {
		if (fetchedLocations) setLocations(fetchedLocations);
	}, [fetchedLocations]);

	useEffect(() => {
		if (!coordinator.all_locations && locations.length === 0)
			setSelectedLocation(locations[0]);
	}, [coordinator.all_locations, locations]);

	if (selectedLocation) {
		return (
			<LocationDetails
				location={selectedLocation}
				coordinator={coordinator}
				canGoBackToList={coordinator.all_locations || locations.length > 1}
				onBack={() => {
					!coordinator.all_locations && locations.length === 1
						? setActiveScreen('main')
						: setSelectedLocation(null);
				}}
				onDeleted={(deletedId) => {
					setLocations((prev) => prev.filter((location) => location.id !== deletedId));
					setSelectedLocation(null);
				}}
			/>
		)
	}

	return (
		<>
			{coordinator.all_locations && (
				<AddLocationModal
					opened={addOpened}
					onClose={closeAdd}
					onCreated={(created) => setLocations((prev) => [...prev, created])}
				/>
			)}

			<Group justify="space-between">
				<Title order={3}>Your manageable locations:</Title>

				{ coordinator.all_locations &&
                  <Button
                    variant="default"
                    c="green"
                    onClick={openAdd}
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
						onClick={openAdd}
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
	)
}