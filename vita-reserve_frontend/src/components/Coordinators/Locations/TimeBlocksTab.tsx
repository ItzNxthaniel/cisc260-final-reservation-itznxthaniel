import type {NewTimeBlockPayload, TimeBlock} from "../../../types.ts";
import { DateInput, TimeInput, TimeValue } from "@mantine/dates";
import { vitaApi } from "../../../api/vitaApi.ts";
import { TrashIcon } from "@phosphor-icons/react";
import { useDisclosure } from "@mantine/hooks";
import { useState } from "react";
import { addOneHour } from "./";
import dayjs from "dayjs";
import {
	ActionIcon,
	Anchor,
	Badge,
	Button,
	Divider,
	Group,
	Modal,
	NumberInput,
	Select,
	Space,
	Stack,
	Table,
	Text
} from "@mantine/core";
import {notifications} from "@mantine/notifications";

interface TimeBlocksTabProps {
	locationId: number;
	timeBlocks: TimeBlock[];
	onAdded: (created: TimeBlock) => void;
	onDeleted: (id: number) => void;
}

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

export default function TimeBlocksTab({ locationId, timeBlocks, onAdded, onDeleted }: TimeBlocksTabProps) {
	const [ newTimeBlock, setNewTimeBlock ] = useState<NewTimeBlockPayload>(INITIAL_NEW_TIMEBLOCK);
	const [ isSubmittingTimeBlock, setIsSubmittingTimeBlock ] = useState<boolean>(false);
	const [ isDeletingTimeBlock, setIsDeletingTimeBlock ] = useState<boolean>(false);
	const [ timeBlockAddOpened, {open: openTimeBlockAdd, close: closeTimeBlockAdd} ] = useDisclosure(false);

	const handleAddTimeBlock = async () => {
		if (!locationId) return;

		setIsSubmittingTimeBlock(true);
		try {
			const created = await vitaApi.newTimeblock(locationId, newTimeBlock);

			if (created) {
				onAdded(created);
				setNewTimeBlock(INITIAL_NEW_TIMEBLOCK);
				closeTimeBlockAdd();

				notifications.show({
					color: "green",
					title: "Time Block Created",
					message: "Successfully created a new time block for this location."
				})
			}
		} catch (err) {
			console.error(err);

			const code = err instanceof Error ? err.message : "Unknown Error";

			notifications.show({
				color: "red",
				title: `Time Block Creation Error (${code})`,
				message: "There was an error while creating a time block. Please try again later."
			})
		} finally {
			setIsSubmittingTimeBlock(false);
		}
	}

	const handleDeleteTimeBlock = async (timeBlockId: number) => {
		setIsDeletingTimeBlock(true);
		try {
			const deleted = await vitaApi.deleteTimeblock(locationId, timeBlockId);
			if (deleted) {
				onDeleted(deleted.id);

				notifications.show({
					color: "green",
					title: "Deleted Time Block",
					message: "Time block has been successfully deleted."
				})
			}
		} catch (err) {
			console.error(err)

			const code = err instanceof Error ? err.message : "Unknown Error";

			notifications.show({
				color: "red",
				title: `Time Block Deletion Error (${code})`,
				message: "There was an error while deleting the time block. Please try again later."
			})
		} finally { setIsDeletingTimeBlock(false) }
	}

	const handleAddClose = () => {
		closeTimeBlockAdd();
		setNewTimeBlock(INITIAL_NEW_TIMEBLOCK);
	}

	return (
		<>
			<Modal size="lg" opened={timeBlockAddOpened} onClose={handleAddClose} title="Add Time Block:" centered>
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
								day_of_week: value !== null ? parseInt(value) : null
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
						value={newTimeBlock.tax_year ?? ''}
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
							onClick={handleAddClose}
							style={{cursor: 'pointer'}}
							disabled={isSubmittingTimeBlock}
						>
							Cancel
						</Button>
						<Button
							variant="filled"
							color="green"
							disabled={newTimeBlock.day_of_week === null || newTimeBlock.start_time === null || newTimeBlock.end_time === null}
							onClick={handleAddTimeBlock}
							loading={isSubmittingTimeBlock}
							style={{cursor: 'pointer'}}
						>
							Add Time Block
						</Button>
					</Group>
				</Stack>
			</Modal>

			<Space h="xs" />

			<Stack gap="md">
				{ timeBlocks.length === 0 ? (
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
					<Stack gap="sm">
						<Group justify="flex-end">
							<Button variant="default" onClick={openTimeBlockAdd} style={{cursor: "pointer"}}>
								Add Time Block
							</Button>
						</Group>

						<Table highlightOnHover>
							<Table.Thead>
								<Table.Tr>
									<Table.Th>Day of Week</Table.Th>
									<Table.Th>Start Time</Table.Th>
									<Table.Th>End Time</Table.Th>
									<Table.Th>Tax Year</Table.Th>
									<Table.Th>Start Date</Table.Th>
									<Table.Th>End Date</Table.Th>
									<Table.Th>Delete</Table.Th>
								</Table.Tr>
							</Table.Thead>

							<Table.Tbody>
								{timeBlocks.map((timeBlock) => (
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
										<Table.Td>
											<ActionIcon
												variant="light"
												color="red"
												loading={isDeletingTimeBlock}
												onClick={() => handleDeleteTimeBlock(timeBlock.id)}
												style={{cursor: 'pointer'}}
											>
												<TrashIcon size={16}/>
											</ActionIcon>
										</Table.Td>
									</Table.Tr>
								))}
							</Table.Tbody>
						</Table>
					</Stack>
				)}
			</Stack>
		</>
	)
}