import {type Dispatch, type SetStateAction, useEffect, useState} from "react";
import type { ActiveScreen } from "./CoordinatorWizard.tsx";
import { useApiQuery } from "../../api/useApiQuery.ts";
import { vitaApi } from "../../api/vitaApi.ts";
import type { Coordinator, Location } from "../../types.ts";
import {Alert, Badge, Button, Group, Modal, MultiSelect, Stack, Table, TextInput, Title, Text} from "@mantine/core";
import {useDisclosure} from "@mantine/hooks";

interface CoordinatorsProps {
	setActiveScreen: Dispatch<SetStateAction<ActiveScreen>>;
}

interface CoordinatorFormState {
	discord_id: string;
	name: string;
	locations: string[];
}

const INITIAL_FORM: CoordinatorFormState = {
	discord_id: '',
	name: '',
	locations: []
};

export default function Coordinators({
	setActiveScreen
}: CoordinatorsProps) {
	const { data: fetchedCoordinators } = useApiQuery(() => vitaApi.getCoordinators());
	const { data: fetchedLocations } = useApiQuery(() => vitaApi.getLocations());

	const [ coordinators, setCoordinators ] = useState<Coordinator[]>([]);
	const [ addOpened, { open: openAdd, close: closeAdd } ] = useDisclosure(false);
	const [ manageOpened, { open: openManage, close: closeManage } ] = useDisclosure(false);

	const [ addForm, setAddForm ] = useState<CoordinatorFormState>(INITIAL_FORM);
	const [ updateForm, setUpdateForm ] = useState<CoordinatorFormState>(INITIAL_FORM);

	const [ isSubmitting, setSubmitting ] = useState<boolean>(false);

	useEffect(() => {
		if (fetchedCoordinators) {
			setCoordinators(fetchedCoordinators)
		}
	}, [fetchedCoordinators]);

	const locationOptions = (fetchedLocations ?? []).map((location) => ({
		value: String(location.id),
		label: location.name
	}));

	const hasAllSelected = (ids: string[]) =>
		(fetchedLocations?.length ?? 0) > 0 && ids.length == fetchedLocations.length;

	const handleAddSubmit = async () => {
		setSubmitting(true)
		try {
			// TODO: ADD COORDINATOR
		} finally {
			setSubmitting(false)
		}
	}

	const handleUpdateSubmit = async () => {
		setSubmitting(true)
		try {
			// TODO: PATCH COORDINATOR
		} finally {
			setSubmitting(false)
		}
	}

	return (
		<>
			<Modal size="lg" opened={addOpened} onClose={closeAdd} title="Add Coordinator" centered>
				<Stack gap="sm">
					<TextInput
						label="Discord ID"
						placeholder="147891648628654082"
						value={addForm.discord_id}
						onChange={(event) => {
							const value = event.currentTarget.value;
							setAddForm((prev) =>
								({ ...prev, discord_id: value }))
						}}
						withAsterisk
					/>
					<TextInput
						label="Name"
						placeholder="Nathaniel"
						value={addForm.name}
						onChange={(event) => {
							const value = event.currentTarget.value;
							setAddForm((prev) =>
								({ ...prev, name: value }))
						}}
						withAsterisk
					/>
					<MultiSelect
						clearable
						label="Locations"
						description="Selecting all available locations will allow the coordinator to manage all locations."
						value={addForm.locations}
						onChange={(event) => setAddForm((prev) => ({ ...prev, locations: event }))}
						data={locationOptions}
					/>

					{hasAllSelected(addForm.locations) && (
						<Alert color='red' title='Warning'>
							<Text size="sm">
								Adding all locations will give the all locations permission. They will be able to manage
								all future locations, along with creating new ones, delete them...
								They also will have access to manage coordinators.
							</Text>
						</Alert>
					)}

					<Group justify="flex-end">
						<Button
							variant="filled"
							loading={isSubmitting}
							disabled={!addForm.discord_id.trim() || !addForm.name.trim()}
							onClick={handleAddSubmit}
						>
							Add Coordinator
						</Button>
					</Group>
				</Stack>
			</Modal>

			<Modal size="lg"  opened={manageOpened} onClose={closeManage} title="Manage Coordinator" centered>
				<Stack gap="sm">
					<TextInput label="Discord ID" disabled value={updateForm.discord_id} />
					<TextInput
						label="Name"
						placeholder="Nathaniel"
						value={updateForm.name}
						onChange={(event) => {
							const value = event.currentTarget.value;
							setUpdateForm((prev) => ({ ...prev, name: value }))
						}}
						withAsterisk
					/>
					<MultiSelect
						clearable
						label="Locations"
						description="Selecting all available locations will allow the coordinator to manage all locations."
						value={updateForm.locations}
						onChange={(value) =>
							setUpdateForm((prev) => ({ ...prev, locations: value}))}
						data={locationOptions}
					/>

					{hasAllSelected(updateForm.locations) && (
						<Alert color='red' title='Warning'>
							<Text>
								Adding all locations will give the all locations permission. They will be able to manage
								all future locations, along with creating new ones, delete them...
								They also will have access to manage coordinators.
							</Text>
						</Alert>
					)}

					<Group justify="flex-end">
						<Button variant="filled" onClick={handleUpdateSubmit} style={{cursor: 'pointer'}}>
							Update Coordinator
						</Button>
					</Group>
				</Stack>
			</Modal>

			<Stack>
				<Group gap="sm" justify="space-between">
					<Title order={3}>Manage Coordinators:</Title>

					<Group gap="xs">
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
									const prefilledIds = coordinator.all_locations
										? (fetchedLocations ?? []).map((location) => String(location.id))
										: (coordinator.locations ?? []).map((location) => String(location.id));

									setUpdateForm({
										discord_id: coordinator.discord_id,
										name: coordinator.name,
										locations: prefilledIds,
									})

									openManage()
								}}
								style={{ cursor: 'pointer' }}
							>
								<Table.Td>{coordinator.discord_id}</Table.Td>
								<Table.Td>{coordinator.name}</Table.Td>
								<Table.Td>
									{coordinator.all_locations ? (
										<Badge color="green">All Locations</Badge>
									) : (
										<Group gap="sm">
											{coordinator.locations?.map((location: Location) => (
												<Badge key={location.id} color="blue">{location.name}</Badge>
											))}
										</Group>
									)}
								</Table.Td>
							</Table.Tr>
						))}
					</Table.Tbody>
				</Table>
			</Stack>

		</>
	)
}