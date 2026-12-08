export interface BookingFormData {
    incomeRange: string | null;
    ageRange: string | null;
    language: string | null;
    hasDisability: boolean;
    isVeteran: boolean;

    firstName: string;
    lastName: string;
    phoneNumber: string;
    zipCode: string;

    selectedDate: string | null;
	locationId: number | null;
	timeBlockId: number | null;
	taxYear: number;
}

export interface ScreeningPayload {
	overIncome: boolean;
	overAge: boolean;
	englishSpeaking: boolean;
	hasDisability: boolean;
	isVeteran: boolean;
}

export interface BulkLocation {
    id: number;
    name: string;
    capacity: number;
	zip_code: string;
}

export interface TimeBlock {
	id: number;
	start_time: string;
	end_time: string;
	day_of_week: number;
	start_day: string;
	end_day: string;
	tax_year: number;
}

export interface Exception {
	id: number,
	day: string,
	start_time: string,
	end_time: string,
	closed: boolean,
	capacity: number,
}

export interface Location {
	id: number;
	name: string;
	capacity: number;
	zip_code: string;
	time_blocks: TimeBlock[];
	exceptions: Exception[];
}

export interface NewLocationPayload {
	name: string | null;
	capacity: number | null;
	zip_code: string | null;
}

export type NewTimeBlockPayload = Omit<TimeBlock, 'id'>;
export type NewExceptionPayload = Omit<Exception, 'id'>;

export interface Coordinator {
	discord_id: string;
	all_locations: boolean;
	name: string;
	locations: Location[];
}

export interface AddCoordinatorPayload {
	discord_id: string;
	all_locations: boolean;
	name: string;
	locations: number[];
}

export type UpdateCoordinatorPayload = AddCoordinatorPayload;

export interface TimeBlockAvailability {
	id: number;
	start_time: string;
	end_time: string;
	max_capacity: number;
	booked_count: number;
	remaining_capacity: number;
}

export interface NewAppointmentPayload {
	location_id: number;
	time_block_id: number;
	selected_date: string;
	first_name: string;
	last_name: string;
	phone_number: string;
	zip_code: string;
	tax_year: number
}