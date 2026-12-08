import type {BookingFormData, BulkLocation, Location, TimeBlockAvailability} from "../../types.ts";
import {Badge, Button, Grid, Group, Loader, Paper, Stack, Text, Title} from "@mantine/core";
import {DatePicker, TimeValue} from "@mantine/dates";
import {useEffect, useState} from "react";
import dayjs from "dayjs";
import {vitaApi} from "../../api/vitaApi.ts";

interface ClientInformationProps {
    formData: BookingFormData;
    updateFormData: (newFields: Partial<BookingFormData>) => void;
	onBack: () => void;
    onNext: () => void;
}

interface LocationWithDistance extends BulkLocation {
	distance: number | null;
}

function calculateDistanceMiles(
	[client_lat, client_long]: [number, number],
	[location_lat, location_lang]: [number, number]
): number {
	const toRadians = (degrees: number) => degrees * (Math.PI / 180);
	const EARTH_RADIUS_MILES = 3958.8;

	const dLat = toRadians(location_lat - client_lat);
	const dLon = toRadians(location_lang - client_long);
	const a =
		Math.sin(dLat / 2) * Math.sin(dLat / 2) +
		Math.cos(toRadians(client_lat)) *
			Math.cos(toRadians(location_lat)) *
			Math.sin(dLon / 2) *
			Math.sin(dLon / 2);
	const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
	return EARTH_RADIUS_MILES * c;
}

async function getCoordsByZip(zip?: string | null): Promise<[number, number] | null> {
	if (!zip || !/^\d{5}$/.test(zip)) return null;

	try {
		const res = await fetch(`https://api.zippopotam.us/us/${zip}`);
		if (!res.ok) return null;

		const data = await res.json();
		const place = data.places?.[0];
		if (!place) return null;

		return [Number(place.latitude), Number(place.longitude)];
	} catch {
		return null;
	}
}
function calculateTaxYear(date: dayjs.Dayjs) {
	const year = date.year();
	const month = date.month();
	const day = date.date();
	if (month < 3 || (month === 3 && day <= 15)) {
		return year - 1;
	}

	return year;
}


export default function AppointmentSelection({ formData, updateFormData, onBack, onNext }: ClientInformationProps) {
    const [ view, setView ] = useState<'date' | 'location' | 'time' | 'review'>('date');

    const next_avail_day = new Date();
	next_avail_day.setDate(next_avail_day.getDate() + 2);

	const [ displayedMonth, setDisplayedMonth ] = useState<string>(() =>
		dayjs(next_avail_day).startOf("month").format("YYYY-MM-DD")
	);
	const [ availableDates, setAvailableDates ] = useState<Set<string>>(new Set());
	const [ isLoadingMonth, setIsLoadingMonth ] = useState<boolean>(false);
	const monthKey = dayjs(displayedMonth).format("YYYY-MM");

	const [ selectedDate, setSelectedDate ] = useState<string | null>(null);
	const [ isLoadingLocations, setIsLoadingLocations ] = useState<boolean>(false);
	const [ availableLocations, setAvailableLocations ] = useState<LocationWithDistance[]>([]);

	const [ selectedLocation, setSelectedLocation ] = useState<Location | null>(null);

	const [ locationAvailability, setLocationAvailability ] = useState<TimeBlockAvailability[]>([]);
	const [ isLoadingLocationAvailability, setIsLoadingLocationAvailability ] = useState<boolean>(false);

	useEffect(() => {
		let cancelled = false;
		setIsLoadingMonth(true);

		vitaApi.peekAvailability(monthKey)
			.then((dates) => {
				if (!cancelled) setAvailableDates(new Set(dates.available_dates))
			}).catch((err) => {
				console.error(err)
				if (!cancelled) setAvailableDates(new Set())
			}).finally(() => setIsLoadingMonth(false))

		return () => { cancelled = true };
	}, [monthKey]);

	useEffect(() => {
		if (selectedDate === null) return;
		let cancelled = false;
		setIsLoadingLocations(true);

		const loadLocationsWithDistance = async () => {
			try {
				const [locations, clientCoords] = await Promise.all([
					vitaApi.getAvailableLocations(selectedDate),
					getCoordsByZip(formData.zipCode)
				])

				const safeLocations = locations ?? [];

				const withDistance: LocationWithDistance[] = await Promise.all(
					safeLocations.map(async (location) => {
						if (!clientCoords) {
							return {...location, distance: null}
						}

						const locationCoords = await getCoordsByZip(location.zip_code);
						const distance = locationCoords
							? calculateDistanceMiles(clientCoords, locationCoords)
							: null;

						return {...location, distance}
					})
				);

				withDistance.sort((a,b) => (a.distance ?? Infinity) - (b.distance ?? Infinity))

				if (!cancelled) setAvailableLocations(withDistance)
			} catch (err) {
				console.error(err)
				if (!cancelled) setAvailableLocations([])
			} finally {
				if (!cancelled) setIsLoadingLocations(false)
			}
		};

		loadLocationsWithDistance();

		return () => { cancelled = true };
	}, [selectedDate, formData.zipCode]);

	useEffect(() => {
		if (formData.locationId === null) return;
		let cancelled = false;

		vitaApi.getLocation(formData.locationId)
			.then((location) => {
				if (!cancelled) setSelectedLocation(location)
			}).catch((err) => {
				console.error(err)
			})
		return () => { cancelled = true };
	}, [formData.locationId]);

	useEffect(() => {
		if (formData.locationId === null || selectedDate === null) return;
		let cancelled = false;
		setIsLoadingLocationAvailability(true);

		vitaApi.getAvailableSlots(formData.locationId, selectedDate)
			.then((slots) => {
				if (!cancelled) setLocationAvailability(slots)
			}).catch((err) => {
				console.error(err)
				if (!cancelled) setLocationAvailability([])
			}).finally(() => {
				if (!cancelled) setIsLoadingLocationAvailability(false)
			})

		return () => { cancelled = true };
	}, [formData.locationId, selectedDate]);

    return (
        <Stack align="center" gap="xs" w="100%">
            <Text ta="center" c="dimmed">
                Next Step: Let's choose an appointment time.<br />
                <Text span size="xs">Notice: Personal Information hasn't been sent to the server.</Text>
            </Text>

            {view === "date" && (
                <>
                    <Title order={4}>First: Let's choose a date.</Title>
	                {isLoadingMonth ? (
						<Loader color="#202020" my="xl"/>
	                ) : (
		                <DatePicker
			                bg={"#f5f5f5"}
			                bdrs={10}
			                firstDayOfWeek={0}
			                highlightToday
			                hideOutsideDates
			                size="lg"
			                minDate={next_avail_day}
			                date={displayedMonth}
			                onDateChange={setDisplayedMonth}
			                value={formData.selectedDate || ''}
			                onChange={(event) =>
				                updateFormData({ selectedDate: event, taxYear: calculateTaxYear(dayjs(event)) })}
			                excludeDate={(dateStr) =>
								!availableDates.has(dayjs(dateStr).format("YYYY-MM-DD"))
							}
		                />
	                )}

	                <Group gap="sm">
		                <Button variant="default" onClick={onBack} style={{cursor: 'pointer'}}>
			                Back to your Information
		                </Button>
		                <Button
		                    color="#002b5c"
		                    onClick={() => {
								setSelectedDate(formData.selectedDate)
								setView("location")
							}}
		                    disabled={formData.selectedDate === ""}
		                    style={{cursor: 'pointer'}}
	                    >
		                    Next
	                    </Button>
	                </Group>

                </>
            )}

            {view === "location" && (
                <>
                    <Title order={4}>Second: Let's choose a location.</Title>
	                {isLoadingLocations && !availableLocations ? (
		                <Loader color="#202020" my="xl"/>
	                ) : (
						<Stack gap="sm">
							{availableLocations.map((location) => {
								const isSelected = formData.locationId === location.id;

								return (
								<Paper
									w="25vw"
									withBorder
									key={location.id}
									p="md"
									bg={isSelected ? "#e7f1ff" : undefined}
									style={{
										cursor: "pointer",
									}}
									onClick={() => {
										updateFormData({ locationId: location.id })
									}}
								>
									<Group gap="sm">
										<Title order={5}>{location.name}</Title>
										<Text c="dimmed">Zip Code: {location.zip_code}</Text>
									</Group>

									{location.distance !== null && (
										<Badge variant="light" color="blue" size="lg">
											{location.distance.toFixed(1)} mi away
										</Badge>
									)}
								</Paper>
							)})}
						</Stack>
	                )}

	                <Group gap="sm">
		                <Button variant="default" onClick={() => {
			                    updateFormData({ locationId: null })
			                    setView('date')
							}}
	                        style={{cursor: 'pointer'}}>
			                Back to Date Selection
		                </Button>
		                <Button
			                color="#002b5c"
			                onClick={() => {
				                setView("time")
			                }}
			                disabled={formData.locationId === null}
			                style={{cursor: 'pointer'}}
		                >
			                Next
		                </Button>
	                </Group>
                </>
            )}

	        {view === "time" && (
				<>
					<Title order={4}>Third: Let's choose an available time block.</Title>
					{isLoadingLocationAvailability || !locationAvailability ? (
						<Loader color="#202020" my="xl"/>
					): (
						<Stack gap="sm">
							<Title ta="center" order={5}>{selectedLocation.name} Availability:</Title>
							<Grid columns={2} grow>

								{locationAvailability.map((slot) => {
									const isUnavailable = slot.remaining_capacity <= 0;
									const isSelected = formData.timeBlockId === slot.id;
									return (
										<Grid.Col span={1}>
											<Paper
												withBorder
												key={slot.id}
												p="sm"
												bg={isUnavailable ? "#f8f9fa" : isSelected ? "#e7f1ff" : undefined}
												style={{
													cursor: isUnavailable ? "not-allowed" : "pointer",
													opacity: isUnavailable ? 0.5 : 1
												}}
												onClick={() => {
													updateFormData({ timeBlockId: slot.id })
												}}
											>
												<Text fw="bold">
													<TimeValue value={slot.start_time} format="12h"/>
													{" - "}
													<TimeValue value={slot.end_time} format="12h"/>
												</Text>
												<Text c="dimmed">Appointment Capacity: {slot.booked_count} / {slot.max_capacity}</Text>
												<Text size="xs" c="dimmed">{slot.remaining_capacity} Slots Remaining</Text>
											</Paper >
										</Grid.Col>
									)
								})}
							</Grid>
						</Stack>
					)}

					<Group gap="sm">
						<Button variant="default" onClick={() => {
							updateFormData({ locationId: null })
							setView('location')
						}}
						        style={{cursor: 'pointer'}}>
							Back to Location Selection
						</Button>
						<Button
							color="#002b5c"
							onClick={onNext}
							disabled={formData.timeBlockId === null}
							style={{cursor: 'pointer'}}
						>
							Continue
						</Button>
					</Group>
				</>
	        )}
        </Stack>
    )
}
