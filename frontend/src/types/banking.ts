export type NavSection = "overview" | "users" | "operations" | "cards" | "partner" | "activity";
export type UserRole = "ADMIN" | "CUSTOMER";

export type AuthUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
};

export type Account = {
  id: string;
  number: string;
  alias: string;
  type: string;
  currency: string;
  balance: number;
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
};

export type Transaction = {
  id: string;
  type: string;
  amount: number;
  description?: string | null;
  reference?: string | null;
  externalReference?: string | null;
  accountId: string;
  counterpartyAccountId?: string | null;
  createdAt: string;
};

export type DashboardSummary = {
  stats: {
    usersCount: number;
    accountsCount: number;
    transactionsCount: number;
    totalBalance: number;
  };
  latestAccounts: Array<{
    id: string;
    alias: string;
    number: string;
    currency: string;
    balance: number;
  }>;
  latestTransactions: Transaction[];
};

export type Card = {
  id: string;
  holderName: string;
  maskedNumber: string;
  expiryMonth: number;
  expiryYear: number;
  status: "ENABLED" | "DISABLED";
  enabledAt?: string | null;
  disabledAt?: string | null;
  account: {
    id: string;
    number: string;
    alias: string;
  };
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
};

export type UserSummary = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  accounts: Account[];
};

export type UserDetail = UserSummary & {
  createdAt: string;
  updatedAt: string;
};
