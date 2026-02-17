import axios from 'axios';

const SANDBOX_BASE_URL = 'https://sandbox.juspay.in';
const SANDBOX_API_KEY = '7D2165A75434823B616C3A63D27710';
const SANDBOX_MERCHANT_ID = 'bachatt';
const SANDBOX_CLIENT_ID = 'bachatt';

const BASE_URL = SANDBOX_BASE_URL;
const API_KEY =  SANDBOX_API_KEY;
const MERCHANT_ID =  SANDBOX_MERCHANT_ID;
const CLIENT_ID =  SANDBOX_CLIENT_ID;

const authHeader = (): string => 'Basic ' + btoa(API_KEY + ':');

const defaultHeaders = () => ({
  Authorization: authHeader(),
  'x-merchantid': MERCHANT_ID,
  'Content-Type': 'application/json',
});

export type SessionBody = {
  order_id: string;
  amount: number | string;
  customer_id: string;
  customer_email: string;
  customer_phone: string;
  payment_page_client_id: string;
  action: string;
  return_url: string;
  description?: string;
  first_name?: string;
  last_name?: string;
  options?: { create_mandate: string };
  mandate?: { max_amount: string; end_date?: string; frequency?: string; amount_rule?: string };
  issuingPsp?: string;
};

/** Mandate creation session body: flat keys options.create_mandate and mandate.max_amount */
export type MandateSessionBody = {
  amount: string;
  order_id: string;
  customer_id: string;
  customer_phone: string;
  customer_email: string;
  payment_page_client_id: string;
  return_url: string;
  action: string;
  'options.create_mandate': string;   
  issuing_psp?: string;
  'mandate.max_amount': string;
};

export type SessionResponse = {
  order_id: string;
  sdk_payload: unknown;
  payment_links?: { web?: string };
};

/** Session body for VPA / payment profile management (action: paymentManagement) */
export type PaymentManagementSessionBody = Omit<SessionBody, 'action'> & {
  action: 'paymentManagement';
};

export async function createSession(
  body: SessionBody | MandateSessionBody | PaymentManagementSessionBody
): Promise<SessionResponse> {
  const { data } = await axios.post<SessionResponse>(`${BASE_URL}/session`, body, {
    headers: defaultHeaders(),
  });
  return data;
}

export async function getOrderStatus(orderId: string): Promise<unknown> {
  const { data } = await axios.get(`${BASE_URL}/orders/${orderId}`, {
    headers: {
      ...defaultHeaders(),
      version: '2020-12-31',
    },
  });
  return data;
}

export type MandateItem = {
  mandate_id: string;
  status: string;
  max_amount: number;
  mandate_type?: string;
  order_id?: string;
  [key: string]: unknown;
};

export type ListMandatesResponse = {
  list: MandateItem[];
  total?: number;
  count?: number;
  offset?: number;
};

export async function listMandates(customerId: string): Promise<ListMandatesResponse> {
  const { data } = await axios.get<ListMandatesResponse>(
    `${BASE_URL}/customers/${customerId}/mandates`,
    {
      headers: {
        Authorization: authHeader(),
        'x-routing-id': customerId,
        version: '2023-06-30',
      },
    }
  );
  return data;
}

export async function mandateCommand(
  mandateId: string,
  customerId: string,
  command: string,
  formParams?: Record<string, string>
): Promise<unknown> {
  const params = new URLSearchParams({ command });
  if (formParams) {
    Object.entries(formParams).forEach(([k, v]) => params.append(k, v));
  }
  const { data } = await axios.post(
    `${BASE_URL}/mandates/${mandateId}`,
    params.toString(),
    {
      headers: {
        Authorization: authHeader(),
        'x-routing-id': customerId,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    }
  );
  return data;
}

export { MERCHANT_ID, CLIENT_ID };
export const CUSTOMER_ID = 'cus_10';
