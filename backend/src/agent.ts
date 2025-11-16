// backend/src/agent.ts

import { LocusClient } from "./locusClient";

export interface AgentStep {
  stepType: "INFO" | "DECISION" | "ERROR";
  description: string;
  data?: any;
}

export interface AgentResult {
  success: boolean;
  finalAmount?: number;
  product?: any;
  locusIntent?: any;
  steps: AgentStep[];
  error?: string;
}

// Helper: choose a simulated catalog based on the query
function getCatalogForQuery(productName: string) {
  const q = productName.toLowerCase();

  // AirPods / earbuds / headphones
  if (
    q.includes("airpods") ||
    q.includes("earbuds") ||
    q.includes("headphones")
  ) {
    return {
      category: "Wireless Earbuds",
      products: [
        {
          id: "wmt-airpods-pro-1",
          name: "Apple AirPods Pro Wireless Earbuds",
          store: "Walmart",
          price: 219,
          rating: 4.5,
          url: "https://www.walmart.com/search?q=airpods%20pro"
        },
        {
          id: "bb-airpods-pro-2",
          name: "Apple AirPods Pro (2nd Generation)",
          store: "Best Buy",
          price: 249,
          rating: 4.8,
          url: "https://www.bestbuy.com/site/searchpage.jsp?st=airpods+pro"
        },
        {
          id: "amz-airpods-pro-3",
          name: "Apple AirPods Pro (Refurbished)",
          store: "Amazon",
          price: 199,
          rating: 4.4,
          url: "https://www.amazon.com/s?k=airpods+pro"
        }
      ]
    };
  }

  // iPhone / smartphone
  if (q.includes("iphone") || q.includes("phone") || q.includes("smartphone")) {
    return {
      category: "Smartphones",
      products: [
        {
          id: "amz-iphone-15",
          name: "Apple iPhone 15 (128GB, Unlocked)",
          store: "Amazon",
          price: 829,
          rating: 4.7,
          url: "https://www.amazon.com/s?k=iphone+15"
        },
        {
          id: "bb-iphone-15",
          name: "Apple iPhone 15 (128GB) – Best Buy",
          store: "Best Buy",
          price: 849,
          rating: 4.8,
          url: "https://www.bestbuy.com/site/searchpage.jsp?st=iphone+15"
        },
        {
          id: "wmt-iphone-14",
          name: "Apple iPhone 14 (128GB)",
          store: "Walmart",
          price: 699,
          rating: 4.5,
          url: "https://www.walmart.com/search?q=iphone+14"
        }
      ]
    };
  }

  // Monitor
  if (q.includes("monitor") || q.includes("display")) {
    return {
      category: "4K Monitors",
      products: [
        {
          id: "amz-lg-4k-27",
          name: "LG 27\" 4K UHD IPS Monitor",
          store: "Amazon",
          price: 329,
          rating: 4.6,
          url: "https://www.amazon.com/s?k=lg+27+4k+monitor"
        },
        {
          id: "bb-dell-4k-27",
          name: "Dell 27\" 4K USB-C Monitor",
          store: "Best Buy",
          price: 379,
          rating: 4.8,
          url: "https://www.bestbuy.com/site/searchpage.jsp?st=dell+4k+monitor"
        },
        {
          id: "wmt-sceptre-4k-27",
          name: "Sceptre 27\" 4K UHD Monitor",
          store: "Walmart",
          price: 249,
          rating: 4.3,
          url: "https://www.walmart.com/search?q=27+4k+monitor"
        }
      ]
    };
  }

  // Mechanical keyboard
  if (q.includes("keyboard")) {
    return {
      category: "Mechanical Keyboards",
      products: [
        {
          id: "amz-gmmk2",
          name: "Glorious GMMK 2 Mechanical Keyboard",
          store: "Amazon",
          price: 109,
          rating: 4.6,
          url: "https://www.amazon.com/s?k=glorious+gmmk+2"
        },
        {
          id: "bb-logi-g915",
          name: "Logitech G915 TKL Wireless Mechanical",
          store: "Best Buy",
          price: 229,
          rating: 4.7,
          url: "https://www.bestbuy.com/site/searchpage.jsp?st=logitech+g915"
        },
        {
          id: "wmt-redragon-k552",
          name: "Redragon K552 Mechanical Gaming Keyboard",
          store: "Walmart",
          price: 39,
          rating: 4.4,
          url: "https://www.walmart.com/search?q=redragon+k552"
        }
      ]
    };
  }

  // Default catalog (general gadget)
  return {
    category: "General Electronics",
    products: [
      {
        id: "amz-bose-qc45",
        name: "Bose QuietComfort 45 Wireless Headphones",
        store: "Amazon",
        price: 279,
        rating: 4.7,
        url: "https://www.amazon.com/s?k=bose+qc45"
      },
      {
        id: "bb-sony-wh1000xm5",
        name: "Sony WH-1000XM5 Wireless Noise Cancelling Headphones",
        store: "Best Buy",
        price: 349,
        rating: 4.8,
        url: "https://www.bestbuy.com/site/searchpage.jsp?st=sony+wh1000xm5"
      },
      {
        id: "wmt-beats-solo3",
        name: "Beats Solo3 Wireless On-Ear Headphones",
        store: "Walmart",
        price: 149,
        rating: 4.3,
        url: "https://www.walmart.com/search?q=beats+solo3"
      }
    ]
  };
}

export async function runShoppingAgent(params: {
  productName: string;
  minRating: number;
  maxBudget?: number;
}): Promise<AgentResult> {
  const steps: AgentStep[] = [];

  try {
    // Step 1: Log user intent
    steps.push({
      stepType: "INFO",
      description: `User requested product "${params.productName}" with minimum rating ${params.minRating}.`,
      data: params
    });

    // Step 2: Choose catalog based on query
    const { category, products } = getCatalogForQuery(params.productName);

    steps.push({
      stepType: "INFO",
      description: `Using simulated catalog for category: ${category}. Found ${products.length} products.`,
      data: products
    });

    // Step 3: Filter by rating
    const filteredByRating = products.filter(
      (p) => p.rating >= params.minRating
    );
    steps.push({
      stepType: "DECISION",
      description: `Filtered products by rating >= ${params.minRating}. Remaining: ${filteredByRating.length}`,
      data: filteredByRating
    });

    // Step 4: Filter by budget if set
    let budgetFiltered = filteredByRating;
    if (params.maxBudget) {
      budgetFiltered = budgetFiltered.filter(
        (p) => p.price <= params.maxBudget!
      );
      steps.push({
        stepType: "DECISION",
        description: `Applied max budget ${params.maxBudget} USDC. Remaining: ${budgetFiltered.length}`,
        data: budgetFiltered
      });
    }

    if (budgetFiltered.length === 0) {
      throw new Error("No products remain after rating/budget filtering.");
    }

    // Step 5: Choose best deal
    const bestDeal = budgetFiltered.reduce((a, b) =>
      a.price < b.price ? a : b
    );
    steps.push({
      stepType: "DECISION",
      description: `Selected best deal: ${bestDeal.name} from ${bestDeal.store} at ${bestDeal.price} USDC (rating ${bestDeal.rating}).`,
      data: bestDeal
    });

    // Step 6: Create Locus (simulated) payment intent
    const locusClient = new LocusClient();
    const locusIntent = await locusClient.createPaymentIntent({
      amountUsdc: bestDeal.price,
      description: `Purchase ${bestDeal.name} from ${bestDeal.store}`,
      metadata: {
        productId: bestDeal.id,
        productName: bestDeal.name,
        store: bestDeal.store,
        url: bestDeal.url
      }
    });

    const isSimulated = locusIntent.status === "simulated_success";
    const isApproved =
      locusIntent.status === "approved" ||
      locusIntent.status === "succeeded" ||
      isSimulated;

    steps.push({
      stepType: "INFO",
      description: isSimulated
        ? "Simulated Locus payment intent created (demo fallback)."
        : "Successfully created Locus payment intent.",
      data: locusIntent
    });

    if (!isApproved) {
      return {
        success: false,
        error: `Locus payment intent not approved (status: ${locusIntent.status}).`,
        product: bestDeal,
        finalAmount: bestDeal.price,
        locusIntent,
        steps
      };
    }

    // SUCCESS RESULT
    return {
      success: true,
      finalAmount: bestDeal.price,
      product: bestDeal,
      locusIntent,
      steps
    };
  } catch (err: any) {
    steps.push({
      stepType: "ERROR",
      description: "Agent failed due to an unexpected error.",
      data: { error: String(err) }
    });

    return {
      success: false,
      error: String(err),
      steps
    };
  }
}

/**
 * Backwards-compatible export for existing routes.ts,
 * which calls runAutoBuyer({ query, minRating, maxBudget }).
 * We just map query -> productName.
 */
export async function runAutoBuyer(params: {
  query: string;
  minRating: number;
  maxBudget?: number;
}): Promise<AgentResult> {
  const { query, minRating, maxBudget } = params;
  return runShoppingAgent({
    productName: query,
    minRating,
    maxBudget
  });
}
