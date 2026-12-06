import type {ScreeningPayload} from "./ApiContext.tsx";
import type {Location} from "../types.ts";

async function request<T>(url: string, options?: RequestInit): Promise<T> {
    const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json' },
        ...options
    });

    if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
    }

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

    getLocations: (): Promise<[Location]> =>
        request<{locations: [Location]}>(`/api/locations`).then((d) => d.locations)

}