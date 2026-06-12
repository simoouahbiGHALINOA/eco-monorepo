export interface PaymentDetails {
  amount: number;
  currency: string;
  paymentMethodId: string;
  customerId: string;
}

export interface PaymentResponse {
  transactionId: string;
  status: 'succeeded' | 'pending' | 'failed';
  receiptUrl?: string;
}

export interface PaymentProvider {
  createPayment(details: PaymentDetails): Promise<PaymentResponse>;
  refundPayment(transactionId: string): Promise<boolean>;
}

export class PaymentService {
  constructor(private provider: PaymentProvider) {}

  async processPayment(details: PaymentDetails): Promise<PaymentResponse> {
    return this.provider.createPayment(details);
  }

  async refund(transactionId: string): Promise<boolean> {
    return this.provider.refundPayment(transactionId);
  }
}