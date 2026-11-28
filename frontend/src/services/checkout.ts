
const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export interface ShippingDetails {
  shippingName: string;
  shippingEmail: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingAddress2?: string;
  shippingCity: string;
  shippingPostalCode: string;
  shippingCountry: string;
}

interface CheckoutResponse {
  success: boolean;
  message: string;
  data: {
    checkoutId: number;
    checkoutUrl: string;
  };
}

export const checkoutApi = {
  async createCheckout(
    shipping: ShippingDetails,
  ): Promise<CheckoutResponse['data']> {
    const response = await fetch(`${API_BASE_URL}/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(shipping),
    });

    const result: CheckoutResponse = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || 'Unable to create checkout session.',
      );
    }

    return result.data;
  },
};
