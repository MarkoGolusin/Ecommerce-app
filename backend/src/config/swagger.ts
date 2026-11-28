
export const swaggerSpec = {
  openapi: '3.0.3',

  info: {
    title: 'Shop API',
    version: '1.0.0',
    description:
      'REST API documentation for the Shop e-commerce application.',
  },

  servers: [
    {
      url: 'http://localhost:5000',
      description: 'Local development server',
    },
  ],

  tags: [
    { name: 'Health', description: 'API health check' },
    { name: 'Authentication', description: 'User authentication' },
    { name: 'Products', description: 'Product catalog' },
    { name: 'Cart', description: 'Shopping cart operations' },
    { name: 'Checkout', description: 'Stripe checkout and payments' },
  ],

  components: {
    securitySchemes: {
      cookieAuth: {
        type: 'apiKey',
        in: 'cookie',
        name: 'accessToken',
        description:
          'HTTP-only JWT cookie. Log in through /api/auth/login first.',
      },
    },

    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          name: { type: 'string', example: 'John Smith' },
          email: {
            type: 'string',
            format: 'email',
            example: 'john@example.com',
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
          },
        },
      },

      Category: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          name: { type: 'string', example: 'Electronics' },
        },
      },

      Product: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          name: { type: 'string', example: 'Wireless Headphones' },
          categoryId: { type: 'integer', example: 1 },
          category: {
            oneOf: [
              { type: 'string', example: 'Electronics' },
              { $ref: '#/components/schemas/Category' },
            ],
          },
          price: { type: 'number', example: 99.99 },
          originalPrice: {
            type: 'number',
            nullable: true,
            example: 129.99,
          },
          rating: { type: 'number', example: 4.8 },
          reviews: { type: 'integer', example: 120 },
          image: {
            type: 'string',
            example: 'https://example.com/headphones.jpg',
          },
          images: {
            type: 'array',
            items: { type: 'string' },
          },
          description: {
            type: 'string',
            example: 'Wireless noise-cancelling headphones.',
          },
          badge: {
            type: 'string',
            nullable: true,
            example: 'Best Seller',
          },
        },
      },

      CartItem: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          productId: { type: 'integer', example: 1 },
          quantity: { type: 'integer', example: 2 },
          product: {
            $ref: '#/components/schemas/Product',
          },
        },
      },

      Cart: {
        type: 'object',
        properties: {
          id: {
            type: 'integer',
            nullable: true,
            example: 1,
          },
          items: {
            type: 'array',
            items: {
              $ref: '#/components/schemas/CartItem',
            },
          },
          totalItems: { type: 'integer', example: 2 },
          subtotal: { type: 'number', example: 199.98 },
        },
      },

      ShippingDetails: {
        type: 'object',
        required: [
          'shippingName',
          'shippingEmail',
          'shippingPhone',
          'shippingAddress',
          'shippingCity',
          'shippingPostalCode',
          'shippingCountry',
        ],
        properties: {
          shippingName: {
            type: 'string',
            minLength: 2,
            maxLength: 100,
            example: 'John Smith',
          },
          shippingEmail: {
            type: 'string',
            format: 'email',
            example: 'john@example.com',
          },
          shippingPhone: {
            type: 'string',
            minLength: 5,
            maxLength: 30,
            example: '+1 202 555 0147',
          },
          shippingAddress: {
            type: 'string',
            minLength: 5,
            maxLength: 200,
            example: '123 Main Street',
          },
          shippingAddress2: {
            type: 'string',
            maxLength: 200,
            example: 'Apartment 4B',
          },
          shippingCity: {
            type: 'string',
            minLength: 2,
            maxLength: 100,
            example: 'New York',
          },
          shippingPostalCode: {
            type: 'string',
            minLength: 2,
            maxLength: 20,
            example: '10001',
          },
          shippingCountry: {
            type: 'string',
            minLength: 2,
            maxLength: 100,
            example: 'United States',
          },
        },
      },

      SuccessResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Operation successful' },
          data: { type: 'object', additionalProperties: true },
        },
      },

      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: {
            type: 'string',
            example: 'Something went wrong',
          },
        },
      },
    },
  },

  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Check API status',
        responses: {
          '200': {
            description: 'API is running',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'Shop API is running!',
                },
              },
            },
          },
        },
      },
    },

    '/api/auth/register': {
      post: {
        tags: ['Authentication'],
        summary: 'Register a new user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                  name: { type: 'string', minLength: 2, maxLength: 80 },
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', minLength: 8, maxLength: 72 },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Account created and authentication cookie set',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'Account created successfully',
                  data: {
                    user: {
                      id: 1,
                      name: 'John Smith',
                      email: 'john@example.com',
                    },
                  },
                },
              },
            },
          },
          '400': { description: 'Invalid registration data' },
          '409': { description: 'Email already exists' },
          '500': { description: 'Server error' },
        },
      },
    },

    '/api/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Log in',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', minLength: 1 },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Login successful; cookie set' },
          '400': { description: 'Invalid login data' },
          '401': { description: 'Invalid email or password' },
          '500': { description: 'Server error' },
        },
      },
    },

    '/api/auth/logout': {
      post: {
        tags: ['Authentication'],
        summary: 'Log out',
        responses: {
          '200': { description: 'Authentication cookie cleared' },
        },
      },
    },

    '/api/auth/me': {
      get: {
        tags: ['Authentication'],
        summary: 'Get the current user',
        security: [{ cookieAuth: [] }],
        responses: {
          '200': {
            description: 'Current user',
            content: {
              'application/json': {
                example: {
                  success: true,
                  data: {
                    user: {
                      id: 1,
                      name: 'John Smith',
                      email: 'john@example.com',
                    },
                  },
                },
              },
            },
          },
          '401': { description: 'Authentication required' },
          '404': { description: 'User not found' },
        },
      },
    },

    '/api/products': {
      get: {
        tags: ['Products'],
        summary: 'Get all products',
        responses: {
          '200': {
            description: 'List of products',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    count: { type: 'integer' },
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/Product' },
                    },
                  },
                },
              },
            },
          },
          '500': { description: 'Failed to fetch products' },
        },
      },
    },

    '/api/products/{id}': {
      get: {
        tags: ['Products'],
        summary: 'Get a product by ID',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer', minimum: 1 },
          },
        ],
        responses: {
          '200': {
            description: 'Product details',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    data: { $ref: '#/components/schemas/Product' },
                  },
                },
              },
            },
          },
          '400': { description: 'Invalid product ID' },
          '404': { description: 'Product not found' },
          '500': { description: 'Server error' },
        },
      },
    },

    '/api/cart': {
      get: {
        tags: ['Cart'],
        summary: 'Get the authenticated user cart',
        security: [{ cookieAuth: [] }],
        responses: {
          '200': {
            description: 'Cart retrieved',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    data: { $ref: '#/components/schemas/Cart' },
                  },
                },
              },
            },
          },
          '401': { description: 'Authentication required' },
        },
      },

      delete: {
        tags: ['Cart'],
        summary: 'Clear the cart',
        security: [{ cookieAuth: [] }],
        responses: {
          '200': { description: 'Cart cleared' },
          '401': { description: 'Authentication required' },
          '500': { description: 'Failed to clear cart' },
        },
      },
    },

    '/api/cart/items': {
      post: {
        tags: ['Cart'],
        summary: 'Add a product to the cart',
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['productId'],
                properties: {
                  productId: { type: 'integer', minimum: 1, example: 1 },
                  quantity: {
                    type: 'integer',
                    minimum: 1,
                    default: 1,
                    example: 2,
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Product added to cart' },
          '400': { description: 'Invalid product ID or quantity' },
          '401': { description: 'Authentication required' },
          '404': { description: 'Product not found' },
        },
      },
    },

    '/api/cart/items/{id}': {
      put: {
        tags: ['Cart'],
        summary: 'Update cart item quantity',
        security: [{ cookieAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer', minimum: 1 },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['quantity'],
                properties: {
                  quantity: {
                    type: 'integer',
                    minimum: 1,
                    example: 3,
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Cart quantity updated' },
          '400': { description: 'Invalid cart item ID or quantity' },
          '401': { description: 'Authentication required' },
          '404': { description: 'Cart or cart item not found' },
        },
      },

      delete: {
        tags: ['Cart'],
        summary: 'Remove an item from the cart',
        security: [{ cookieAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer', minimum: 1 },
          },
        ],
        responses: {
          '200': { description: 'Product removed from cart' },
          '400': { description: 'Invalid cart item ID' },
          '401': { description: 'Authentication required' },
          '404': { description: 'Cart or cart item not found' },
        },
      },
    },

    '/api/checkout': {
      post: {
        tags: ['Checkout'],
        summary: 'Create a Stripe Checkout Session',
        description:
          'Calculates the total from the authenticated user cart, saves shipping details, and creates a Stripe-hosted payment session.',
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ShippingDetails',
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Checkout session created',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'Checkout session created.',
                  data: {
                    checkoutId: 1,
                    checkoutUrl: 'https://checkout.stripe.com/...',
                  },
                },
              },
            },
          },
          '400': { description: 'Invalid shipping details or empty cart' },
          '401': { description: 'Authentication required' },
          '500': { description: 'Unable to create checkout session' },
        },
      },
    },

    '/api/checkout/webhook': {
      post: {
        tags: ['Checkout'],
        summary: 'Receive Stripe webhook events',
        description:
          'Stripe calls this endpoint. The Stripe-Signature header is verified against the raw request body.',
        parameters: [
          {
            name: 'Stripe-Signature',
            in: 'header',
            required: true,
            schema: { type: 'string' },
            description: 'Signature supplied by Stripe.',
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                description: 'Stripe event payload',
                additionalProperties: true,
              },
            },
          },
        },
        responses: {
          '200': { description: 'Webhook event received and processed' },
          '400': { description: 'Invalid signature or checkout reference' },
          '500': { description: 'Webhook processing failed' },
        },
      },
    },
  },
};
