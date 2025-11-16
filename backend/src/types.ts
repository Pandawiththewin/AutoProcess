export type AgentStepType = "INFO" | "DECISION" | "PAYMENT" | "ERROR";

export interface AgentStep {
  stepType: AgentStepType;
  description: string;
  data?: any;
}

export interface AgentInput {
  query: string;
  minRating: number;
  maxBudget?: number;
}

export interface Product {
  id: string;
  name: string;
  store: string;
  price: number;
  rating: number;
  url: string;
}

export interface AgentResult {
  success: boolean;
  steps: AgentStep[];
  chosenProduct?: Product;
  total?: number;
  locusIntent?: any;
  order?: any;
  error?: string;
}
