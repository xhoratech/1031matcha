declare module '@paystack/inline-js' {
  export interface PaystackTransactionResult {
    id?: number;
    reference: string;
    message?: string;
    status?: string;
  }

  export interface PaystackLoadInfo {
    id?: number;
    accessCode?: string;
    customer?: Record<string, unknown>;
  }

  export interface PaystackError {
    message?: string;
  }

  export interface PaystackResumeCallbacks {
    onLoad?: (info: PaystackLoadInfo) => void;
    onSuccess?: (transaction: PaystackTransactionResult) => void;
    onCancel?: () => void;
    onError?: (error: PaystackError) => void;
  }

  export default class PaystackPop {
    resumeTransaction(accessCode: string, callbacks?: PaystackResumeCallbacks): unknown;
  }
}
