// backend/src/locusClient.ts

import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

export interface LocusConfig {
  baseUrl: string;
  apiKey: string;
  customerId?: string;
  merchantWallet?: string;
  paymentIntentPath?: string;
}

export interface LocusPaymentIntent {
  id: string;
  status: string;
  amount: string | number;
  currency: string;
  description?: string;
  metadata?: any;
  [key: string]: any;
}

export class LocusClient {
  private config: LocusConfig;

  constructor(config?: Partial<LocusConfig>) {
    const baseUrl =
      config?.baseUrl ||
      process.env.LOCUS_BASE_URL ||
      "https://api.paywithlocus.com";

    const apiKey = config?.apiKey || process.env.LOCUS_API_KEY || "";
    const customerId =
      config?.customerId || process.env.LOCUS_CUSTOMER_ID || undefined;
    const merchantWallet =
      config?.merchantWallet ||
      process.env.LOCUS_MERCHANT_WALLET ||
      undefined;

    const paymentIntentPath =
      config?.paymentIntentPath ||
      process.env.LOCUS_PAYMENT_INTENT_PATH ||
      "/payment-intents"; // default; overridden via .env

    if (!apiKey) {
      throw new Error("LOCUS_API_KEY is required.");
    }

    this.config = {
      baseUrl,
      apiKey,
      customerId,
      merchantWallet,
      paymentIntentPath,
    };
  }

  private get client() {
    return axios.create({
      baseURL: this.config.baseUrl,
      headers: {
        Authorization: `Bearer ${this.config.apiKey}`,
        "Content-Type": "application/json",
      },
    });
  }

  async createPaymentIntent(params: {
    amountUsdc: number;
    description: string;
    metadata?: any;
  }): Promise<LocusPaymentIntent> {
    const body: any = {
      amount: params.amountUsdc.toString(),
      currency: "USDC",
      description: params.description,
      metadata: params.metadata || {},
    };

    // Only send these if configured
    if (this.config.merchantWallet) {
      body.destination_wallet = this.config.merchantWallet;
    }
    if (this.config.customerId) {
      body.customer_id = this.config.customerId;
    }

    try {
      const res = await this.client.post(
        this.config.paymentIntentPath!,
        body
      );
      return res.data as LocusPaymentIntent;
    } catch (err: any) {
      const status = err?.response?.status;

      // 404 from Locus -> endpoint path not found.
      // For the hackathon demo, simulate a successful payment intent
      // so the agent flow still completes end-to-end.
      if (status === 404) {
        console.warn(
          "Locus endpoint returned 404 for",
          this.config.paymentIntentPath,
          "- simulating successful payment intent for demo."
        );

        const simulated: LocusPaymentIntent = {
          id: `simulated_${Date.now()}`,
          status: "simulated_success",
          amount: params.amountUsdc.toString(),
          currency: "USDC",
          description: params.description,
          metadata: {
            ...(params.metadata || {}),
            simulated: true,
            simulation_reason:
              "Locus endpoint 404; using demo fallback until correct path is configured.",
          },
        };

        return simulated;
      }

      // Re-throw other errors so the agent can surface them
      throw err;
    }
  }
}
