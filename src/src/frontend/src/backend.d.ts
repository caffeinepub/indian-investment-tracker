import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface Address {
    street: string;
    country: string;
    city: string;
    state: string;
    pincode: string;
}
export interface Nominee {
    contact: string;
    relationship: string;
    name: string;
}
export type InvestmentId = bigint;
export interface PanVerification {
    status: boolean;
    details: string;
    verifiedAt: bigint;
}
export interface Investment {
    id: InvestmentId;
    documents: Array<ExternalBlob>;
    purchaseDate: bigint;
    name: string;
    createdAt: bigint;
    user: Principal;
    currentValue: RsPaisa;
    updatedAt: bigint;
    notes: string;
    category: InvestmentCategory;
    investedAmount: RsPaisa;
}
export interface AadhaarVerification {
    status: boolean;
    details: string;
    verifiedAt: bigint;
}
export interface InvestmentUpdate {
    purchaseDate: bigint;
    name: string;
    currentValue: RsPaisa;
    notes: string;
    category: InvestmentCategory;
    investedAmount: RsPaisa;
}
export type RsPaisa = bigint;
export interface Analytics {
    totalProfitLoss: RsPaisa;
    totalInvested: RsPaisa;
    totalCurrentValue: RsPaisa;
}
export interface UserProfile {
    dob: string;
    nominee?: Nominee;
    name: string;
    email: string;
    permanentAddress?: Address;
    temporaryAddress?: Address;
    riskAppetite: Variant_low_high_medium;
    kycCompleted: boolean;
    phone: string;
}
export enum InvestmentCategory {
    nps = "nps",
    ppf = "ppf",
    mutualFunds = "mutualFunds",
    stocks = "stocks",
    postOfficeSchemes = "postOfficeSchemes",
    seniorCitizenSavingsScheme = "seniorCitizenSavingsScheme",
    realEstate = "realEstate",
    other = "other",
    chits = "chits",
    ulip = "ulip",
    bankFds = "bankFds",
    nationalSavingsSchemes = "nationalSavingsSchemes",
    corporateFds = "corporateFds",
    silverBonds = "silverBonds",
    sovereignGoldBonds = "sovereignGoldBonds",
    privatePensionPlans = "privatePensionPlans",
    bonds = "bonds",
    equity = "equity",
    debtFunds = "debtFunds",
    pensionSchemes = "pensionSchemes"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_low_high_medium {
    low = "low",
    high = "high",
    medium = "medium"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createInvestment(data: InvestmentUpdate): Promise<InvestmentId>;
    deleteDocument(investmentId: InvestmentId, documentIndex: bigint): Promise<void>;
    deleteInvestment(investmentId: InvestmentId): Promise<void>;
    filterInvestmentsByCategory(category: InvestmentCategory): Promise<Array<Investment>>;
    getAadhaarVerification(): Promise<AadhaarVerification | null>;
    getAnalytics(): Promise<Analytics>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDocuments(investmentId: InvestmentId): Promise<Array<ExternalBlob>>;
    getInvestment(investmentId: InvestmentId): Promise<Investment>;
    getInvestments(_user: Principal): Promise<Array<Investment>>;
    getPanVerification(): Promise<PanVerification | null>;
    getUserProfile(_user: Principal): Promise<UserProfile | null>;
    hasVerifiedAadhaar(): Promise<boolean>;
    hasVerifiedPan(): Promise<boolean>;
    isCallerAdmin(): Promise<boolean>;
    listAllUserInvestments(): Promise<Array<Investment>>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateInvestment(investmentId: InvestmentId, data: InvestmentUpdate): Promise<void>;
    uploadDocument(investmentId: InvestmentId, blob: ExternalBlob): Promise<void>;
    verifyAadhaar(details: string): Promise<void>;
    verifyPan(details: string): Promise<void>;
}
