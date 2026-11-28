
import type { Request, Response } from 'express';
import type Stripe from 'stripe';
import { z } from 'zod';

import { prisma } from '../config/database.js';
import { stripe } from '../config/stripe.js';
import type { Prisma } from '../../generated/prisma/client.js';

const SHIPPING_COST = 5.00;
const CURRENCY = 'usd';

const checkoutSchema = z.object({
  shippingName: z.string().trim().min(2).max(100),
  shippingEmail: z.string().trim().email(),
  shippingPhone: z.string().trim().min(5).max(30),
  shippingAddress: z.string().trim().min(5).max(200),
  shippingAddress2: z.string().trim().max(200).optional(),
  shippingCity: z.string().trim().min(2).max(100),
  shippingPostalCode: z.string().trim().min(2).max(20),
  shippingCountry: z.string().trim().min(2).max(100),
});

export async function createCheckout(
  req: Request,
  res: Response,
) {
  try {
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
      return;
    }

    const validation = checkoutSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: 'Invalid shipping information.',
        errors: validation.error.flatten().fieldErrors,
      });
      return;
    }

    const shipping = validation.data;

    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      res.status(400).json({
        success: false,
        message: 'Your cart is empty.',
      });
      return;
    }

    // Calculate prices using database values.
    const subtotalCents = cart.items.reduce((total, item) => {
      const priceCents = Math.round(Number(item.product.price) * 100);

      if (!Number.isSafeInteger(priceCents) || priceCents < 0) {
        throw new Error('Invalid product price.');
      }

      return total + priceCents * item.quantity;
    }, 0);

    const shippingCents = Math.round(SHIPPING_COST * 100);
    const totalCents = subtotalCents + shippingCents;

    if (!Number.isSafeInteger(totalCents) || totalCents <= 0) {
      res.status(400).json({
        success: false,
        message: 'Invalid checkout total.',
      });
      return;
    }

    // Save this cart snapshot so payment confirmation only
    // removes the items included in this checkout.
    const checkout = await prisma.checkout.create({
      data: {
        userId,
        ...shipping,
        shippingAddress2: shipping.shippingAddress2 || null,
        subtotal: (subtotalCents / 100).toFixed(2),
        shippingCost: (shippingCents / 100).toFixed(2),
        total: (totalCents / 100).toFixed(2),
        currency: CURRENCY.toUpperCase(),
        cartSnapshot: cart.items.map((item) => ({
          cartItemId: item.id,
          quantity: item.quantity,
        })),
      },
    });

    try {
      const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] =
        cart.items.map((item) => ({
          price_data: {
            currency: CURRENCY,
            product_data: {
              name: item.product.name,
            },
            unit_amount: Math.round(
              Number(item.product.price) * 100,
            ),
          },
          quantity: item.quantity,
        }));

      lineItems.push({
        price_data: {
          currency: CURRENCY,
          product_data: {
            name: 'Shipping',
          },
          unit_amount: shippingCents,
        },
        quantity: 1,
      });

const session = await stripe.checkout.sessions.create({
  mode: 'payment',
  line_items: lineItems,
  customer_email: shipping.shippingEmail,
  metadata: {
    checkoutId: String(checkout.id),
    userId: String(userId),
  },
  payment_intent_data: {
    metadata: {
      checkoutId: String(checkout.id),
      userId: String(userId),
    },
  },
  success_url:
    `${process.env.FRONTEND_URL}/checkout/success` +
    '?session_id={CHECKOUT_SESSION_ID}',
  cancel_url:
    `${process.env.FRONTEND_URL}/checkout/cancel` +
    `?checkout_id=${checkout.id}`,
});

      await prisma.checkout.update({
        where: { id: checkout.id },
        data: {
          stripeCheckoutSessionId: session.id,
        },
      });

      if (!session.url) {
        throw new Error('Stripe did not return a checkout URL.');
      }

      res.status(201).json({
        success: true,
        message: 'Checkout session created.',
        data: {
          checkoutId: checkout.id,
          checkoutUrl: session.url,
        },
      });
    } catch (stripeError) {
      await prisma.checkout.update({
        where: { id: checkout.id },
        data: { status: 'FAILED' },
      });

      throw stripeError;
    }
  } catch (error) {
    console.error('Checkout error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to create checkout session.',
    });
  }
}

// Remove only the cart quantities included in the paid checkout.
async function removePurchasedCartItems(
  tx: Prisma.TransactionClient,
  checkout: {
    userId: number | null;
    cartSnapshot: unknown;
  },
) {
  if (!checkout.userId || !Array.isArray(checkout.cartSnapshot)) {
    return;
  }

  const cart = await tx.cart.findUnique({
    where: { userId: checkout.userId },
  });

  if (!cart) return;

  for (const entry of checkout.cartSnapshot) {
    if (
      typeof entry !== 'object' ||
      entry === null ||
      !('cartItemId' in entry) ||
      !('quantity' in entry)
    ) {
      continue;
    }

    const cartItemId = entry.cartItemId;
    const purchasedQuantity = entry.quantity;

    if (
      typeof cartItemId !== 'number' ||
      typeof purchasedQuantity !== 'number' ||
      !Number.isInteger(cartItemId) ||
      !Number.isInteger(purchasedQuantity) ||
      purchasedQuantity <= 0
    ) {
      continue;
    }

    const currentItem = await tx.cartItem.findFirst({
      where: {
        id: cartItemId,
        cartId: cart.id,
      },
    });

    if (!currentItem) continue;

    if (currentItem.quantity > purchasedQuantity) {
      await tx.cartItem.update({
        where: { id: cartItemId },
        data: {
          quantity: {
            decrement: purchasedQuantity,
          },
        },
      });
    } else {
      await tx.cartItem.delete({
        where: { id: cartItemId },
      });
    }
  }
}

// Stripe calls this endpoint after payment events.
export async function stripeWebhook(
  req: Request,
  res: Response,
) {
  const signature = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret || typeof signature !== 'string') {
    res.status(400).send('Missing Stripe webhook configuration.');
    return;
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      webhookSecret,
    );
  } catch (error) {
    console.error('Stripe signature verification failed:', error);

    res.status(400).send('Invalid webhook signature.');
    return;
  }

  try {
    if (
      event.type === 'checkout.session.completed' ||
      event.type === 'checkout.session.async_payment_succeeded'
    ) {
      const session = event.data.object as Stripe.Checkout.Session;

      if (session.payment_status !== 'paid') {
        res.status(200).json({ received: true });
        return;
      }

      const checkoutId = Number(session.metadata?.checkoutId);

      if (!Number.isInteger(checkoutId) || checkoutId <= 0) {
        res.status(400).send('Invalid checkout reference.');
        return;
      }

      await prisma.$transaction(async (tx) => {
        const checkout = await tx.checkout.findUnique({
          where: { id: checkoutId },
        });

        if (!checkout) {
          throw new Error('Checkout record not found.');
        }

        if (
          checkout.stripeCheckoutSessionId !== session.id
        ) {
          throw new Error('Stripe session does not match checkout.');
        }

        // Makes repeated webhook deliveries safe.
        const updated = await tx.checkout.updateMany({
          where: {
            id: checkoutId,
            status: 'PENDING',
          },
          data: {
            status: 'PAID',
            stripePaymentIntentId:
              typeof session.payment_intent === 'string'
                ? session.payment_intent
                : session.payment_intent?.id ?? null,
          },
        });

        if (updated.count === 1) {
          await removePurchasedCartItems(tx, checkout);
        }
      });
    }

    if (event.type === 'checkout.session.expired') {
      const session = event.data.object as Stripe.Checkout.Session;
      const checkoutId = Number(session.metadata?.checkoutId);

      if (Number.isInteger(checkoutId) && checkoutId > 0) {
        await prisma.checkout.updateMany({
          where: {
            id: checkoutId,
            stripeCheckoutSessionId: session.id,
            status: 'PENDING',
          },
          data: {
            status: 'CANCELLED',
          },
        });
      }
    }

    res.status(200).json({ received: true });
  } catch (error) {
    console.error('Stripe webhook processing error:', error);

    res.status(500).json({
      success: false,
      message: 'Webhook processing failed.',
    });
  }
}
