import { vitaApi } from "../../api/vitaApi.ts";
import { useApiQuery } from "../../api/useApiQuery.ts";
import {
	Button,
	Group,
	Stack,
	Table,
	Title,
	Text,
	Anchor,
	TextInput,
	NumberInput,
	Loader,
	Modal,
	Tabs, Space, Select, Divider, Badge
} from "@mantine/core";
import {DateInput, TimeInput, TimeValue} from "@mantine/dates";
import dayjs from 'dayjs';
import { useDisclosure } from '@mantine/hooks';
import { type Dispatch, type SetStateAction, useEffect, useState } from "react";
import type {Location, NewLocationPayload, Coordinator, BulkLocation, NewTimeBlockPayload} from "../../types.ts";
import type { ActiveScreen } from "./CoordinatorWizard.tsx";


interface LocationsProps {
	coordinator: Coordinator;
    setActiveScreen: Dispatch<SetStateAction<ActiveScreen>>;
}

const INITIAL_NEW_LOCATION: NewLocationPayload = {
    name: null,
    capacity: 8,
	zip_code: null
};

const INITIAL_NEW_TIMEBLOCK: NewTimeBlockPayload = {
	day_of_week: null,
	start_time: null,
	end_time: null,
	start_day: null,
	end_day: null,
	tax_year: null
};

const DAY_OF_WEEK_OPTIONS = [
	{ value: '0', label: 'Sunday' },
    { value: '1', label: 'Monday' },
    { value: '2', label: 'Tuesday' },
    { value: '3', label: 'Wednesday' },
    { value: '4', label: 'Thursday' },
    { value: '5', label: 'Friday' },
    { value: '6', label: 'Saturday' }
];

function addOneHour(timeStr: string): string | null {
	if (!timeStr) return null;

	const [hoursStr, minutesStr] = timeStr.split(':');
	const hours = parseInt(hoursStr);
	const minutes = parseInt(minutesStr);

	if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;

	const nextHour = (hours + 1) % 24;
	return `${nextHour.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

export default function Locations({
    coordinator,
	setActiveScreen
}: LocationsProps) {
	const { data: fetchedLocations } = useApiQuery(() => vitaApi.getLocations());

	const [ locations, setLocations ] = useState<BulkLocation[]>([]);
    const [ selectedLocation, setSelectedLocation ] = useState<BulkLocation | null>(null);
	const [ locationDetails, setLocationDetails ] = useState<Location | null>(null);


	const [ newLocation, setNewLocation ] = useState<NewLocationPayload>(INITIAL_NEW_LOCATION);
	const [ newTimeBlock, setNewTimeBlock ] = useState<NewTimeBlockPayload>(INITIAL_NEW_TIMEBLOCK);

	const [ isLoading, setLoading ] = useState<boolean>(false);
	const [ isLoadingSelected, setLoadingSelected ] = useState<boolean>(false);
	const [ isSubmittingTimeBlock, setIsSubmittingTimeBlock ] = useState<boolean>(false);

	const [ confirmationOpened, { open: openConfirmation, close: closeConfirmation } ] = useDisclosure(false);
	const [ addOpened, { open: openAdd, close: closeAdd } ] = useDisclosure(false);
	const [ timeBlockAddOpened, { open: openTimeBlockAdd, close: closeTimeBlockAdd } ] = useDisclosure(false);
	const [ exceptionAddOpened, { open: openExceptionAdd, close: closeExceptionAdd } ] = useDisclosure(false);

	useEffect(() => {
		if (fetchedLocations) {
			setLocations(fetchedLocations);
		}
	}, [fetchedLocations]);

	useEffect(() => {
		if (!coordinator.all_locations && locations?.length === 1) {
			setSelectedLocation(locations[0]);
		}
	}, [coordinator.all_locations, locations]);

	useEffect(() => {
		if (!selectedLocation) {
			setLocationDetails(null);
			return;
		}

		let cancelled = false;
		setLoadingSelected(true);

		vitaApi.getLocation(selectedLocation.id).then((data) => {
			if (!cancelled) {
				setLocationDetails(data);
			}
		}).catch((error) => {
			console.error(error);
		}).finally(() => {
			if (!cancelled) {
				setLoadingSelected(false);
			}
		})

		return () => {
			cancelled = true;
		}
	}, [selectedLocation?.id]);

	const handleNewLocation = async () => {
		setLoading(true);

		try {
			const location = await vitaApi.newLocation(newLocation);
			if (location) {
				setLocations((prev) => [...prev, location]);
				setNewLocation(INITIAL_NEW_LOCATION);
				closeAdd();
			}
		} finally {
			setLoading(false);
		}
	};

	const handleAddTimeBlock = async () => {
		if (!selectedLocation) return;

		setIsSubmittingTimeBlock(true);
		try {
			const created = await vitaApi.newTimeblock(selectedLocation.id, newTimeBlock);

			if (created) {
				setLocationDetails((prev) => prev ? {
					...prev, time_blocks: [...prev.time_blocks, created]
				} : prev);
				setNewTimeBlock(INITIAL_NEW_TIMEBLOCK);
				closeTimeBlockAdd();
			}
		} catch (error) {
			console.error(error);
		} finally {
			setIsSubmittingTimeBlock(false);
		}
	}

    const handleBackToAllLocations= ()=> {
        if (!coordinator.all_locations && locations.length === 1) {
            setActiveScreen('main');
        } else {
            setSelectedLocation(null);
        }
    }

	if (isLoading) {
		return <Loader ta="center" color="#202020" />
	}

    if (selectedLocation) {
		if (isLoadingSelected || !locationDetails) {
			return <Loader ta="center" color="#202020" />
		}

        return (
			<>
		        <Stack gap="md" w="100%">
		            <Group justify="space-between">
		                <Title order={3}>Managing <Text span inherit c="#1F32C4">{selectedLocation.name}</Text></Title>

			            <Group gap="xs">
				            {coordinator.all_locations && (
					            <>
						            <Modal size="lg" opened={confirmationOpened}
						                   onClose={closeConfirmation} title="Confirmation"
						                   centered
						            >
							            <Stack gap="sm">
								            <Title order={4}>Are you sure you want to delete{' '}
									            <Text span inherit c="#1F32C4">{selectedLocation.name}</Text>
											</Title>

								            <Group w="100%" justify="flex-end">
									            <Button variant="filled" bg="red" onClick={async () => {
										            let locationId = selectedLocation.id;
										            let success = await vitaApi.deleteLocation(locationId);

										            if (success) {
											            setLocations((prev) =>
												            prev.filter((location) =>
													            location.id !== locationId)
											            );
										            }
										            setSelectedLocation(null);
										            closeConfirmation();
									            }}>
										            Yes, Delete
									            </Button>

									            <Button variant="default" onClick={closeConfirmation}>
										            No, Cancel
									            </Button>
								            </Group>
							            </Stack>

						            </Modal>

						            <Button variant="default" c="red" onClick={openConfirmation}>
							            Delete Location
						            </Button>
					            </>
				            )}
				            <Button variant="default" onClick={() => handleBackToAllLocations()}>
					            { !coordinator.all_locations && locations?.length === 1
						            ? 'Back to Dashboard'
						            : 'Back to All Locations'
								}
				            </Button>
			            </Group>
		            </Group>

		            <Text c="dimmed">
			            Default Capacity: {locationDetails?.capacity ?? selectedLocation.capacity}
			            {locationDetails?.zip_code ? ` • Zip Code: ${locationDetails.zip_code}` : ''}
					</Text>

			        <Tabs defaultValue="timeblocks">
				        <Tabs.List>
					        <Tabs.Tab value="timeblocks">
						        Time Blocks
					        </Tabs.Tab>

					        <Tabs.Tab value="exceptions">
						        Exceptions
					        </Tabs.Tab>
				        </Tabs.List>

				        <Tabs.Panel value="timeblocks">
					        <Modal size="lg" opened={timeBlockAddOpened} onClose={closeTimeBlockAdd} title="Add Time Block: " centered>
								<Stack gap="sm">
									<Select
										withAsterisk
										label="Day of the Week"
										placeholder="Select day"
										data={DAY_OF_WEEK_OPTIONS}
										value={newTimeBlock.day_of_week !== null
											? String(newTimeBlock.day_of_week)
											: null
										}
										onChange={(value) => {
											setNewTimeBlock((prev) => ({
												...prev,
												day_of_week: parseInt(value)
											}))
										}}
									/>
									<Group grow>
										<TimeInput
											withAsterisk
											label="Start Time"
											placeholder="01:00 PM"
											value={newTimeBlock.start_time ?? ''}
											onChange={(event) => {
												const startValue = event.currentTarget.value;
												setNewTimeBlock((prev) => ({
													...prev,
													start_time: startValue || null,
													end_time: startValue ? addOneHour(startValue) : null,
												}));
											}}
										/>
										<TimeInput
											disabled
											withAsterisk
											label="End Time"
											placeholder="02:00 PM"
											value={newTimeBlock.end_time ?? ''}
										/>
									</Group>

									<Divider label="Season Availability (Optional)" labelPosition="left" />

									<NumberInput
										label="Tax Year"
										placeholder="2026"
										allowDecimal={false}
										value={newTimeBlock.tax_year ?? null}
										onChange={(value) => {
											setNewTimeBlock((prev) => ({
												...prev,
												tax_year: typeof value === 'number' ? value : null,
											}));
										}}
									/>

									<Group grow >
										<DateInput
											label="Start Date"
											firstDayOfWeek={0}
											placeholder="12/12/2026"
											value={newTimeBlock.start_day ?? ''}
											onChange={(event) => {
												setNewTimeBlock((prev) => ({
													...prev,
													start_day: event || null,
												}));
											}}
										/>
										<DateInput
											label="End Date"
											firstDayOfWeek={0}
											placeholder="12/12/2026"
											value={newTimeBlock.end_day ?? ''}
											onChange={(event) => {
												setNewTimeBlock((prev) => ({
													...prev,
													end_day: event || null,
												}));
											}}
										/>
									</Group>

									<Group justify="flex-end">
										<Button
											variant="default"
											onClick={closeTimeBlockAdd}
											style={{cursor: 'pointer'}}
										>
											Cancel
										</Button>
										<Button
											variant="filled"
											color="green"
											disabled={newTimeBlock.day_of_week === null || newTimeBlock.start_time === null || newTimeBlock.end_time === null}
											onClick={handleAddTimeBlock}
											style={{cursor: 'pointer'}}
										>
											Add Time Block
										</Button>
									</Group>
								</Stack>
					        </Modal>

							<Space h="xs" />

					        <Stack gap="md">
						        { locationDetails?.time_blocks.length === 0 ? (
							        <Text ta="center">No Time Blocks, try{' '}
								        <Anchor
									        component="button"
									        type="button"
									        onClick={openTimeBlockAdd}
									        style={{cursor: 'pointer'}}
								        >
									        adding one
								        </Anchor>
								        .
							        </Text>
						        ): (
									<Group>
										<Button variant="default" onClick={openTimeBlockAdd}>
											Add Time Block
										</Button>

										<Table highlightOnHover>
											<Table.Thead>
												<Table.Tr>
													<Table.Th>Day of Week</Table.Th>
													<Table.Th>Start Time</Table.Th>
													<Table.Th>End Time</Table.Th>
													<Table.Th>Tax Year</Table.Th>
													<Table.Th>Start Date</Table.Th>
													<Table.Th>End Date</Table.Th>
												</Table.Tr>
											</Table.Thead>

											<Table.Tbody>
												{locationDetails?.time_blocks.map((timeBlock) => (
													<Table.Tr key={timeBlock.id} style={{cursor: 'pointer'}}>
														<Table.Td>{DAY_OF_WEEK_OPTIONS.find((option) =>
															option.value === String(timeBlock.day_of_week))?.label}
														</Table.Td>
														<Table.Td>
															<TimeValue value={timeBlock.start_time} format="12h"/>
														</Table.Td>
														<Table.Td>
															<TimeValue value={timeBlock.end_time} format="12h"/>
														</Table.Td>
														<Table.Td>{timeBlock.tax_year ?? "Repeated"}</Table.Td>
														<Table.Td>{timeBlock.start_day ? (
															<Text size="sm">{
																dayjs(timeBlock.start_day)
																	.format("MMMM D")
															}</Text>
														) : (
															<Badge color="gray" variant="light">Ongoing</Badge>
														)}
														</Table.Td>
														<Table.Td>{timeBlock.end_day ? (
															<Text size="sm">{
																dayjs(timeBlock.end_day)
																	.format("MMMM D")
															}</Text>
														) : (
															<Badge color="gray" variant="light">Ongoing</Badge>
														)}
														</Table.Td>
													</Table.Tr>
												))}
											</Table.Tbody>
										</Table>
									</Group>
						        )}
					        </Stack>
				        </Tabs.Panel>

				        <Tabs.Panel value="exceptions">
					        <Stack gap="md">
						        <Table>

						        </Table>
					        </Stack>
				        </Tabs.Panel>
			        </Tabs>
		        </Stack>
			</>
        )
    }

	return (
		<>
			{coordinator.all_locations && (
				<Modal opened={addOpened} onClose={closeAdd} title="Add a Location" centered>
					<Stack>
						<TextInput
							label="Location Name"
							withAsterisk
							placeholder="Location Name"
							value={newLocation.name ?? ""}
							onChange={(event) => {
								const value = event.currentTarget.value;
								setNewLocation((prev) =>
									({ ...prev, name: value }))
							}}
						/>

						<TextInput
							label="Location Zip Code"
							withAsterisk
							placeholder="13820"
							value={newLocation.zip_code ?? ""}
							onChange={(event) => {
								const value = event.currentTarget.value;
								setNewLocation((prev) =>
									({ ...prev, zip_code: value }))
							}}
						/>

						<NumberInput
							label="Default Capacity"
							withAsterisk
							min={1}
							allowDecimal={false}
							value={newLocation.capacity ?? 8}
							onChange={(value) => {
								setNewLocation((prev) => ({
									...prev,
									capacity: typeof value === 'number' ? value : 8,
								}))
							}}
						/>

						<Button
							onClick={handleNewLocation}
							disabled={!newLocation.name || !newLocation.zip_code || newLocation.capacity === null || newLocation.capacity < 1}
						>
							Add Location
						</Button>
					</Stack>
				</Modal>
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