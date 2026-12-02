import { apiFetch } from "./http"
import type { Account, AccountRequest } from "../types/Account"
import type {PageResponse} from "../types/PageResponse.ts";

const accountPath = "/accounts";

export async function fetchAccounts(): Promise<Account[]> {
    const response = await apiFetch<PageResponse<Account>>(accountPath)
    return response.content
}

export async function fetchAccountsByCustomerId(customerId: number): Promise<Account[]> {
    const response = await apiFetch<PageResponse<Account>>(`${accountPath}?customerId=${customerId}`)
    return response.content
}

export function createAccount(accountRequest: AccountRequest): Promise<Account>{
    return apiFetch<Account>(accountPath , {
        method: "POST",
        body: JSON.stringify(accountRequest)
    })
}

export function activateAccount(id: number): Promise<Account> {
    return apiFetch<Account>(`${accountPath}/${id}/open`, {
        method: "PATCH"
    });
}

export function deactivateAccount(id: number): Promise<Account> {
    return apiFetch<Account>(`${accountPath}/${id}/close`, {
        method: "PATCH"
    });
}