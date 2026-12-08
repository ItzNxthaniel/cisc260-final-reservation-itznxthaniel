import type {Exception, NewExceptionPayload, Location, TimeBlock} from "../../../types.ts";
import {vitaApi} from "../../../api/vitaApi.ts";
import {useDisclosure} from "@mantine/hooks";
import {useState} from "react";
import { DateInput, TimeInput, TimeValue } from "@mantine/dates";
import {TrashIcon} from "@phosphor-icons/react";
import { addOneHour } from "./";
import dayjs from "dayjs";
import {
	ActionIcon,
	Anchor,
	Badge,
	Button,
	Checkbox,
	Group,
	Modal,
	NumberInput,
	Space,
	Stack,
	Table,
	Text
} from "@mantine/core";
import {notifications} from "@mantine/notifications";

interface ExceptionsTabProps {
	location: Location;
	onAdded: (created: Exception) => void;
	onDeleted: (id: number) => void;
}

function INITIAL_NEW_EXCEPTION(defaultCapacity: number): NewExceptionPayload {
	return {
		day: null,
		start_time: null,
		end_time: null,
		closed: false,
		capacity: defaultCapacity
	}
}

function isWithinDateRange(date: dayjs.Dayjs, time_block: TimeBlock): boolean {
	const {start_day, end_day, tax_year} = time_block;

	if (tax_year !== null) {
		const filingYear = tax_year + 1;
		 if (date.year() !== filingYear) return false;

		 if (start_day && date.isBefore(dayjs(start_day), "day")) return false;
		 if (end_day && date.isAfter(dayjs(end_day), "day")) return false;

		 return true;
	}

	if (!start_day && !end_day) return true;

	const currentYear = date.year();
	const start = start_day ? dayjs(start_day).year(currentYear) : null;
	const end = end_day ? dayjs(end_day).year(currentYear) : null;

	if (start && date.isBefore(start, "day")) return false;
	if (end && date.isAfter(end, "day")) return false;

	return true;
}

function isTimeBlockDate(date: dayjs.Dayjs, time_blocks: TimeBlock[]): boolean {
	if (!time_blocks || time_blocks.length === 0) return false;

	return time_blocks.some((time_block) =>
			time_block.day_of_week === date.day() && isWithinDateRange(date, time_block)
	);
}

export default function ExceptionsTab({location, onAdded, onDeleted}: ExceptionsTabProps) {
	const [newException, setNewException] = useState<NewExceptionPayload>(INITIAL_NEW_EXCEPTION(location.capacity));
	const [isSubmittingException, setIsSubmittingException] = useState<boolean>(false);
	const [exceptionAddOpened, {open: openExceptionAdd, close: closeExceptionAdd}] = useDisclosure(false);
	const [isDeletingException, setIsDeletingException] = useState<boolean>(false);

	const handleAddException = async () => {
		if (!location) return;

		setIsSubmittingException(true);
		try {
			const created = await vitaApi.newException(location.id, newException);

			if (created) {
				onAdded(created);
				setNewException(INITIAL_NEW_EXCEPTION(location.capacity));
				closeExceptionAdd();

				notifications.show({
					color: "green",
					title: "New Exception Created",
					message: `Successfully created a new exception for ${location.name}`
				})
			}
		} catch (err) {
			console.error(err);

			const code = err instanceof Error ? err.message : "Unknown Error";

			notifications.show({
				color: "red",
				title: `Exception Creation Error (${code})`,
				message: "There was an error while creating an exception. Please try again later."
			})
		} finally { setIsSubmittingException(false); }
	}

	const handleDeleteException = async (exceptionId: number) => {
		setIsDeletingException(true)
		try {
			const deleted = await vitaApi.deleteException(location.id, exceptionId);
			if (deleted) {
				onDeleted(deleted.id);

				notifications.show({
					color: "green",
					title: "Deleted Exception",
					message: "Exception has been successfully deleted."
				})
			}
		} catch (err) {
			console.error(err);

			const code = err instanceof Error ? err.message : "Unknown Error";

			notifications.show({
				color: "red",
				title: `Exception Deletion Error (${code})`,
				message: "There was an error while deleting an exception. Please try again later."
			})
		} finally { setIsDeletingException(false) }
	}

	const handleAddClose = () => {
		closeExceptionAdd();
		setNewException(INITIAL_NEW_EXCEPTION(location.capacity));
	}

	return (
		<>
			<Modal size="lg" opened={exceptionAddOpened} onClose={handleAddClose} title="Add Exception:" centered>
				<Stack gap="sm">
					<DateInput
						withAsterisk
						label="Date"
						placeholder="Select Day"
						firstDayOfWeek={0}
						excludeDate={
							(date) => dayjs(date).isBefore(dayjs())
							|| !isTimeBlockDate(dayjs(date), location.time_blocks)
						}
						value={newException.day ?? ''}
						onChange={(event) => {
							setNewException((prev) => ({
								...prev,
								day: event || null,
							}))
						}}
					/>
					<Group grow>
						<TimeInput
							withAsterisk
							label="Start Time"
							placeholder="01:00 PM"
							value={newException.start_time ?? ''}
							onChange={(event) => {
								const startValue = event.currentTarget.value;
								setNewException((prev) => ({
									...prev,
									start_time: startValue || null,
									end_time: prev.end_time == null && startValue ? addOneHour(startValue) : prev.end_time,
								}));
							}}
						/>
						<TimeInput
							withAsterisk
							label="End Time"
							placeholder="02:00 PM"
							value={newException.end_time ?? ''}
							onChange={(event) => {
								const endValue = event.currentTarget.value;
								setNewException((prev) => ({
									...prev,
									end_time: endValue || null,
								}));
							}}
						/>
					</Group>

					<Group grow>
						<Checkbox
							label="Site Closed"
							checked={newException.closed}
							onChange={(event) => {
								const isChecked = event.currentTarget.checked;
								setNewException((prev) => ({
									...prev,
									closed: isChecked,
								}))
							}}
						/>
						<NumberInput
							label="Capacity"
							withAsterisk
							min={1}
							allowDecimal={false}
							value={newException.capacity ?? 8}
							onChange={(value) => {
								setNewException((prev) => ({
									...prev,
									capacity: typeof value === 'number' ? value : 8,
								}))
							}}
						/>
					</Group>

					<Group justify="flex-end">
						<Button
							variant="default"
							onClick={handleAddClose}
							style={{cursor: 'pointer'}}
							disabled={isSubmittingException}
						>
							Cancel
						</Button>
						<Button
							variant="filled"
							color="green"
							disabled={newException.day === null || newException.start_time === null || newException.end_time === null}
							onClick={handleAddException}
							loading={isSubmittingException}
							style={{cursor: 'pointer'}}
						>
							Add Exception
						</Button>
					</Group>
				</Stack>
			</Modal>

			<Space h="xs" />

			<Stack gap="md">
				{location.exceptions.length === 0 ? (
					<Text ta="center">No Exceptions, try{' '}
						<Anchor
							component="button"
							type="button"
							onClick={openExceptionAdd}
							style={{cursor: 'pointer'}}
						>
							adding one
						</Anchor>
						.
					</Text>
				) : (
					<Stack gap="sm">
						<Group justify="flex-end">
							<Button variant="default" onClick={openExceptionAdd} style={{cursor: "pointer"}}>
								Add Exception
							</Button>
						</Group>

						<Table>
							<Table.Thead>
								<Table.Tr>
									<Table.Th>Date</Table.Th>
									<Table.Th>Start Time</Table.Th>
									<Table.Th>End Time</Table.Th>
									<Table.Th>Closed</Table.Th>
									<Table.Th>Capacity</Table.Th>
									<Table.Th>Delete</Table.Th>
								</Table.Tr>
							</Table.Thead>

							<Table.Tbody>
								{location.exceptions.map((exception) => (
									<Table.Tr key={exception.id} style={{cursor: 'pointer'}}>
										<Table.Td>
											{dayjs(exception.day).format("MMM D, YYYY")}
										</Table.Td>
										<Table.Td>
											<TimeValue value={exception.start_time} format="12h"/>
										</Table.Td>
										<Table.Td>
											<TimeValue value={exception.end_time} format="12h"/>
										</Table.Td>
										<Table.Td>
											{exception.closed ? (
												<Badge color="red" variant="light">Closed</Badge>
											) : (
												<Badge color="yellow" variant="light">Modified</Badge>
											)}
										</Table.Td>
										<Table.Td>
											{exception.closed ? 0 : (exception.capacity ?? location.capacity ?? 8)}
										</Table.Td>
										<Table.Td>
											<ActionIcon
												variant="light"
												color="red"
												loading={isDeletingException}
												onClick={() => handleDeleteException(exception.id)}
											>
												<TrashIcon size={16} />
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