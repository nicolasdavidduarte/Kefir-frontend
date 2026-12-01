import { apiFetch } from "./http"
import type { Loan, LoanRequest } from "../types/Loan.ts"
import type {PageResponse} from "../types/PageResponse.ts";

const loanPath = "/loans";

export async function fetchLoans(): Promise<Loan[]> {
    const response = await apiFetch<PageResponse<Loan>>(loanPath)
    return response.content
}

export function createLoan(loanRequest: LoanRequest): Promise<Loan>{
    return apiFetch<Loan>(loanPath , {
        method: "POST",
        body: JSON.stringify(loanRequest)
    })
}

export function approveLoan(id: number): Promise<Loan> {
    return apiFetch<Loan>(`${loanPath}/${id}/approve`, {
        method: "PATCH"
    });
}

export function chargeOffLoan(id: number, reason: string): Promise<Loan> {
    return apiFetch<Loan>(`${loanPath}/${id}/chargeoff`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ reason })
    });
}