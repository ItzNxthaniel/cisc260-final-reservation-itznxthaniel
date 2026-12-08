import type {
	Location,
	BulkLocation,
	NewLocationPayload,
	Coordinator,
	ScreeningPayload,
	NewTimeBlockPayload, TimeBlock, NewExceptionPayload, Exception, TimeBlockAvailability, NewAppointmentPayload
} from "../types.ts";

export class ApiError extends Error {
	code: number;

	constructor(message: string, code: number) {
		super(message);
		this.name = "ApiError";
		this.code = code;
	}
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
    const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json' },
        ...options
    });

    if (!res.ok) {
		let errorMessage = `API error (${res.status}) on ${url}`;

		try {
			const errData = (await res.json()) as { error?: string; status?: number };
			if (errData.error) errorMessage = errData.error;
		} catch {
  			errorMessage = await res.text();
		}
    
        throw new ApiError(errorMessage, res.status);
    }
    
    if (res.status === 204) return {} as T;

    return await res.json();
}

export const vitaApi = {
    getCount: (type: 'appointments' | 'locations' | 'coordinators'): Promise<number> =>
        request<{ count: number }>(`/api/${type}/count`).then((d) => d.count),

    checkScreening: (payload: ScreeningPayload)=>
        request<{isEligible: boolean}>(`/api/screen`, {
            method: 'POST',
            body: JSON.stringify(payload)
        }).then((d) => d.isEligible),

    getLocations: () =>
        request<{locations: BulkLocation[]}>(`/api/locations`).then((d) => d.locations),

	getLocation: (id: number) =>
		request<Location>(`/api/locations/${id}`),

	newLocation: (payload: NewLocationPayload) =>
		request<{id: number, name: string, capacity: number, zip_code: string}>(`api/locations`, {
			method: 'POST',
			body: JSON.stringify(payload)
		}),

	deleteLocation: (id: number) => request<{id: number}>(`/api/locations/${id}`, { method: 'DELETE' })
		.then((d) => d.id !== 0),

	getCoordinators: () =>
		request<{coordinators: Coordinator[]}>(`/api/coordinators`).then((d) => d.coordinators),

	newTimeblock: (location_id: number, payload: NewTimeBlockPayload) =>
		request<TimeBlock>(`/api/locations/${location_id}/timeblocks`, {
			method: 'POST',
			body: JSON.stringify(payload)
		}),

	deleteTimeblock: (location_id: number, id: number) =>
		request<{id: number}>(`/api/locations/${location_id}/timeblocks/${id}`, { method: 'DELETE' }),

	newException: (location_id: number, payload: NewExceptionPayload) =>
		request<Exception>(`/api/locations/${location_id}/exceptions`, {
				method: 'POST',
				body: JSON.stringify(payload)
			}),

	deleteException: (location_id: number, id: number) =>
		request<{id: number}>(`/api/locations/${location_id}/exceptions/${id}`, { method: 'DELETE' }),

	peekAvailability: (month: string) =>
		request<{available_dates: string[]}>(`/api/availability/peek?date=${month}`),

	getAvailableLocations: (date: String) =>
		request<{locations: BulkLocation[]}>(`/api/availability?date=${date}`).then((d) => d.locations),

	getAvailableSlots: (location_id: number, date: string) =>
		request<{slots: TimeBlockAvailability[]}>(`/api/availability/slots?location_id=${location_id}&date=${date}`)
			.then((d) => d.slots),

	scheduleAppointment: (payload: NewAppointmentPayload) =>
		request<{id: number}>(`/api/appointments`, {
				method: 'POST',
				body: JSON.stringify(payload)
			})
}