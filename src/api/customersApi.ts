import { apiFetch } from "./http"
import type { Customer, CustomerCreationRequest } from "../types/Customer"
import type {PageResponse} from "../types/PageResponse.ts";

const customerPath = "/customers";

export async function fetchCustomers(): Promise<Customer[]> {
    const response = await apiFetch<PageResponse<Customer>>(customerPath)
    return response.content
}

export function fetchCustomersByNameOrDocument(customerQuery: string): Promise<Customer[]> {
    return apiFetch<Customer[]>(
        `${customerPath}/search/${encodeURIComponent(customerQuery)}`
    );
}

export function createCustomer(customerCreationRequest: CustomerCreationRequest): Promise<Customer>{
    return apiFetch<Customer>(customerPath , {
        method: "POST",
        body: JSON.stringify(customerCreationRequest)
    })
}

export function activateCustomer(id: number): Promise<Customer> {
    return apiFetch<Customer>(`${customerPath}/${id}/status/activate`, {
        method: "POST"
    });
}

export function deactivateCustomer(id: number): Promise<Customer> {
    return apiFetch<Customer>(`${customerPath}/${id}/status/deactivate`, {
        method: "POST"
    });
}