export interface BookingFormData {
    incomeRange: string | null;
    ageRange: string | null;
    language: string | null;
    hasDisability: boolean;
    isVeteran: boolean;

    locationId: number | null;
    timeBlockId: number | null;

    firstName: string;
    lastName: string;
    phoneNumber: string;
    zipCode: string;

    selectedDate: string | null;
}

export interface ScreeningPayload {
	overIncome: boolean;
	overAge: boolean;
	englishSpeaking: boolean;
	hasDisability: boolean;
	isVeteran: boolean;
}

export interface Location {
    id: number;
    name: string;
    capacity: number;
	zip_code: string;
}

export interface NewLocationPayload {
	name: string | null;
	capacity: number | null;
	zip_code: string | null;
}

export interface Coordinator {
	discord_id: string;
	all_locations: boolean;
	name: string;
}

export interface AddCoordinatorPayload {
	discord_id: string;
	all_locations: boolean;
	name: string;
	locations: number[];
}