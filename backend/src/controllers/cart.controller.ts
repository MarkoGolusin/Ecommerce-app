import type { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/database.js';

const addItemSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().positive().default(1),
});

const updateItemSchema = z.object({
  quantity: z.number().int().positive(),
});

// Get or create the authenticated user's cart.
async function getOrCreateCart(userId: number) {
  return prisma.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });
}

// Return cart with product details and calculated totals.
async function getCartData(userId: number) {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          product: {
            include: {
              category: true,
            },
          },
        },
        orderBy: { id: 'asc' },
      },
    },
  });

  if (!cart) {
    return {
      id: null,
      items: [],
      totalItems: 0,
      subtotal: 0,
    };
  }

  const items = cart.items.map((item) => ({
    id: item.id,
    productId: item.productId,
    quantity: item.quantity,
    product: {
      ...item.product,
      category: item.product.category.name,
    },
  }));

  return {
    id: cart.id,
    items,
    totalItems: items.reduce((total, item) => total + item.quantity, 0),
    subtotal: items.reduce(
      (total, item) => total + item.product.price * item.quantity,
      0
    ),
  };
}

// GET /api/cart
export async function getCart(req: Request, res: Response) {
  try {
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const cart = await getCartData(req.userId);

    return res.json({
      success: true,
      data: cart,
    });
  } catch (error) {
    console.error('Get cart error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve cart',
    });
  }
}

// POST /api/cart/items
export async function addCartItem(req: Request, res: Response) {
  try {
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const validation = addItemSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID or quantity',
      });
    }

    const { productId, quantity } = validation.data;

    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    const cart = await getOrCreateCart(req.userId);

    await prisma.cartItem.upsert({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId,
        },
      },
      update: {
        quantity: { increment: quantity },
      },
      create: {
        cartId: cart.id,
        productId,
        quantity,
      },
    });

    const updatedCart = await getCartData(req.userId);

    return res.status(200).json({
      success: true,
      message: 'Product added to cart',
      data: updatedCart,
    });
  } catch (error) {
    console.error('Add cart item error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to add product to cart',
    });
  }
}

// PUT /api/cart/items/:id
export async function updateCartItem(req: Request, res: Response) {
  try {
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const itemId = Number(req.params.id);
    const validation = updateItemSchema.safeParse(req.body);

    if (!Number.isInteger(itemId) || itemId <= 0 || !validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid cart item ID or quantity',
      });
    }

    const cart = await prisma.cart.findUnique({
      where: { userId: req.userId },
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found',
      });
    }

    const result = await prisma.cartItem.updateMany({
      where: {
        id: itemId,
        cartId: cart.id,
      },
      data: {
        quantity: validation.data.quantity,
      },
    });

    if (result.count === 0) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found',
      });
    }

    const updatedCart = await getCartData(req.userId);

    return res.json({
      success: true,
      message: 'Cart quantity updated',
      data: updatedCart,
    });
  } catch (error) {
    console.error('Update cart item error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to update cart item',
    });
  }
}

// DELETE /api/cart/items/:id
export async function removeCartItem(req: Request, res: Response) {
  try {
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const itemId = Number(req.params.id);

    if (!Number.isInteger(itemId) || itemId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid cart item ID',
      });
    }

    const cart = await prisma.cart.findUnique({
      where: { userId: req.userId },
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found',
      });
    }

    const result = await prisma.cartItem.deleteMany({
      where: {
        id: itemId,
        cartId: cart.id,
      },
    });

    if (result.count === 0) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found',
      });
    }

    const updatedCart = await getCartData(req.userId);

    return res.json({
      success: true,
      message: 'Product removed from cart',
      data: updatedCart,
    });
  } catch (error) {
    console.error('Remove cart item error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to remove cart item',
    });
  }
}

// DELETE /api/cart
export async function clearCart(req: Request, res: Response) {
  try {
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const cart = await prisma.cart.findUnique({
      where: { userId: req.userId },
    });

    if (cart) {
      await prisma.cartItem.deleteMany({
        where: { cartId: cart.id },
      });
    }

    return res.json({
      success: true,
      message: 'Cart cleared',
      data: {
        id: cart?.id ?? null,
        items: [],
        totalItems: 0,
        subtotal: 0,
      },
    });
  } catch (error) {
    console.error('Clear cart error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to clear cart',
    });
  }
}