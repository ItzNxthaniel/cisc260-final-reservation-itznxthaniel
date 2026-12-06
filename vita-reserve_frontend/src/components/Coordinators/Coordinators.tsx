import {type Dispatch, type SetStateAction, useEffect, useState} from "react";
import type { ActiveScreen } from "./CoordinatorWizard.tsx";
import { useApiQuery } from "../../api/useApiQuery.ts";
import { vitaApi } from "../../api/vitaApi.ts";
import type {AddCoordinatorPayload, Coordinator} from "../../types.ts";
import {Alert, Badge, Button, Group, Modal, MultiSelect, Stack, Table, TextInput, Title, Text} from "@mantine/core";
import {useDisclosure} from "@mantine/hooks";

interface CoordinatorsProps {
	setActiveScreen: Dispatch<SetStateAction<ActiveScreen>>;
}

const INITIAL_ADD_COORDINATOR: AddCoordinatorPayload = {
	discord_id: '',
	all_locations: false,
	name: '',
	locations: [] as number[]
};

export default function Coordinators({
	setActiveScreen
}: CoordinatorsProps) {
	const { data: fetchedCoordinators } = useApiQuery(() => vitaApi.getCoordinators());
	const { data: fetchedLocations } = useApiQuery(() => vitaApi.getLocations());
	const [ coordinators, setCoordinators ] = useState<Coordinator[]>([]);
	const [ addOpened, { open: openAdd, close: closeAdd } ] = useDisclosure(false);
	const [ manageOpened, { open: openManage, close: closeManage } ] = useDisclosure(false);
	const [ selectedCoordinator, setSelectedCoordinator ] = useState<Coordinator | null>(null);
	const [ newCoordinator, setNewCoordinator ] = useState(INITIAL_ADD_COORDINATOR);
	const [ selectedLocationIds, setSelectedLocationIds ] = useState<number[]>([]);

	useEffect(() => {
		if (fetchedCoordinators) {
			setCoordinators(fetchedCoordinators)
		}
	}, [fetchedCoordinators]);

	return (
		<>
			<Modal size="lg" opened={addOpened} onClose={closeAdd} title="Add Coordinator" centered>
				<Stack gap="sm">
					<TextInput
						label="Discord ID"
						placeholder="147891648628654082"
						value={newCoordinator.discord_id}
						onChange={(event) =>
							setNewCoordinator((prev) =>
								({ ...prev, discord_id: event.currentTarget.value }))
						}
						withAsterisk
					/>
					<TextInput
						label="Name"
						placeholder="Nathaniel"
						value={newCoordinator.name}
						onChange={(event) =>
							setNewCoordinator((prev) =>
								({ ...prev, name: event.currentTarget.value }))
						}
						withAsterisk
					/>
					<MultiSelect
						clearable
						label="Locations"
						description="Selecting all available locations will allow the coordinator to manage all locations."
						value={selectedLocationIds}
						onChange={setSelectedLocationIds}
						data={
							(fetchedLocations ?? []).map((location) => ({
								value: location.id,
								label: location.name
							}))
						}
					/>

					{selectedLocationIds.length == fetchedLocations?.length && (
						<Alert color='red' title='Warning'>
							<Text>
								Adding all locations will give the all locations permission. They will be able to manage
								all future locations, along with creating new ones, delete them...
								They also will have access to manage coordinators.
							</Text>
						</Alert>
					)}

					<Group justify="flex-end">
						<Button variant="filled" onClick={closeAdd}>
							Add Coordinator
						</Button>
					</Group>
				</Stack>
			</Modal>

			<Modal size="lg"  opened={manageOpened} onClose={closeManage} title="Manage Coordinator" centered>

			</Modal>

			<Stack>
				<Group justify="space-between">
					<Title order={3}>Your manageable locations:</Title>

					<Button
						variant="default"
						c="green"
						onClick={openAdd}
						style={{cursor: 'pointer'}}
					>
						Add Coordinator
					</Button>


					<Button
						variant="default"
						onClick={() => setActiveScreen('main')}
						style={{cursor: 'pointer'}}
					>
						Back to Dashboard
					</Button>
				</Group>

				<Table highlightOnHover>
					<Table.Thead>
						<Table.Tr>
							<Table.Th>Discord ID</Table.Th>
							<Table.Th>Name</Table.Th>
							<Table.Th>Locations</Table.Th>
						</Table.Tr>
					</Table.Thead>

					<Table.Tbody>
						{coordinators?.map((coordinator) => (
							<Table.Tr
								key={coordinator.discord_id}
								onClick={() => {
									setSelectedCoordinator(coordinator)
									openManage()
								}}
								style={{ cursor: 'pointer' }}
							>
								<Table.Td>{coordinator.discord_id}</Table.Td>
								<Table.Td>{coordinator.name}</Table.Td>
								<Table.Td>{coordinator.all_locations && (
									<Badge color="green">All Locations</Badge>
								)}</Table.Td>
							</Table.Tr>
						))}
					</Table.Tbody>
				</Table>
			</Stack>

		</>
	)
}