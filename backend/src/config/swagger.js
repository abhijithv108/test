/**
 * OpenAPI 3.0 specification for Swagger UI mounted at /api-docs.
 * Defined declaratively so documentation stays accurate and controllers stay concise.
 */

const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Task Management Application API',
    version: '1.0.0',
    description:
      'REST API for a multi-user Task Management Application with JWT authentication, Zod validation, and strict per-user task ownership.',
  },
  servers: [
    {
      url: '/api',
      description: 'API base path (relative to current host)',
    },
  ],
  tags: [
    { name: 'Health', description: 'Service health check' },
    { name: 'Auth', description: 'User registration, login, and profile' },
    { name: 'Tasks', description: 'Protected task CRUD, filtering, sorting, and stats' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Provide the JWT returned from /auth/register or /auth/login.',
      },
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', example: '675f1a2b3c4d5e6f7a8b9c0d' },
          name: { type: 'string', example: 'Abhijith Kumar' },
          email: { type: 'string', format: 'email', example: 'abhijith@example.com' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      Task: {
        type: 'object',
        properties: {
          id: { type: 'string', example: '675f1a2b3c4d5e6f7a8b9c11' },
          user_id: { type: 'string', example: '675f1a2b3c4d5e6f7a8b9c0d' },
          title: { type: 'string', example: 'Complete API documentation' },
          description: { type: 'string', example: 'Add Swagger specs and Postman collection' },
          priority: { type: 'string', enum: ['Low', 'Medium', 'High'], example: 'High' },
          status: {
            type: 'string',
            enum: ['Pending', 'In Progress', 'Completed'],
            example: 'In Progress',
          },
          due_date: { type: 'string', format: 'date-time', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      TaskStats: {
        type: 'object',
        properties: {
          total: { type: 'integer', example: 12 },
          pending: { type: 'integer', example: 4 },
          inProgress: { type: 'integer', example: 3 },
          completed: { type: 'integer', example: 5 },
        },
      },
      Pagination: {
        type: 'object',
        properties: {
          page: { type: 'integer', example: 1 },
          limit: { type: 'integer', example: 10 },
          totalItems: { type: 'integer', example: 12 },
          totalPages: { type: 'integer', example: 2 },
          hasNextPage: { type: 'boolean', example: true },
          hasPrevPage: { type: 'boolean', example: false },
        },
      },
      RegisterRequest: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name: { type: 'string', minLength: 2, maxLength: 100, example: 'Abhijith Kumar' },
          email: { type: 'string', format: 'email', example: 'abhijith@example.com' },
          password: { type: 'string', minLength: 6, maxLength: 128, example: 'SecurePass123' },
          confirmPassword: { type: 'string', minLength: 6, maxLength: 128, example: 'SecurePass123' },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'abhijith@example.com' },
          password: { type: 'string', example: 'SecurePass123' },
        },
      },
      CreateTaskRequest: {
        type: 'object',
        required: ['title'],
        properties: {
          title: { type: 'string', minLength: 1, maxLength: 150, example: 'Prepare demo slides' },
          description: { type: 'string', maxLength: 2000, example: 'Highlight security and architecture' },
          priority: { type: 'string', enum: ['Low', 'Medium', 'High'], default: 'Medium' },
          status: {
            type: 'string',
            enum: ['Pending', 'In Progress', 'Completed'],
            default: 'Pending',
          },
          due_date: { type: 'string', format: 'date-time', nullable: true, example: '2026-12-30T17:00:00.000Z' },
        },
      },
      UpdateTaskRequest: {
        type: 'object',
        properties: {
          title: { type: 'string', minLength: 1, maxLength: 150 },
          description: { type: 'string', maxLength: 2000 },
          priority: { type: 'string', enum: ['Low', 'Medium', 'High'] },
          status: { type: 'string', enum: ['Pending', 'In Progress', 'Completed'] },
          due_date: { type: 'string', format: 'date-time', nullable: true },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Validation failed' },
          errors: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string', example: 'email' },
                message: { type: 'string', example: 'Please provide a valid email address' },
              },
            },
          },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Check API health',
        responses: {
          200: {
            description: 'Service is running',
            content: {
              'application/json': {
                example: { success: true, status: 'ok', timestamp: '2026-12-29T08:30:00.000Z' },
              },
            },
          },
        },
      },
    },
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new user',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterRequest' } } },
        },
        responses: {
          201: {
            description: 'User registered successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string', example: 'Registration successful' },
                    data: {
                      type: 'object',
                      properties: {
                        token: { type: 'string' },
                        user: { $ref: '#/components/schemas/User' },
                      },
                    },
                  },
                },
              },
            },
          },
          400: { description: 'Validation error', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          409: { description: 'Email already registered', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Log in an existing user',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } } },
        },
        responses: {
          200: {
            description: 'Login successful',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string', example: 'Login successful' },
                    data: {
                      type: 'object',
                      properties: {
                        token: { type: 'string' },
                        user: { $ref: '#/components/schemas/User' },
                      },
                    },
                  },
                },
              },
            },
          },
          400: { description: 'Validation error', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          401: { description: 'Invalid email or password', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
    '/auth/profile': {
      get: {
        tags: ['Auth'],
        summary: 'Get authenticated user profile',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Current user profile',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: {
                      type: 'object',
                      properties: {
                        user: { $ref: '#/components/schemas/User' },
                      },
                    },
                  },
                },
              },
            },
          },
          401: { description: 'Missing or invalid token', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
    '/tasks': {
      post: {
        tags: ['Tasks'],
        summary: 'Create a new task for the authenticated user',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateTaskRequest' } } },
        },
        responses: {
          201: {
            description: 'Task created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string', example: 'Task created successfully' },
                    data: { type: 'object', properties: { task: { $ref: '#/components/schemas/Task' } } },
                  },
                },
              },
            },
          },
          400: { description: 'Validation error' },
          401: { description: 'Unauthorized' },
        },
      },
      get: {
        tags: ['Tasks'],
        summary: 'List authenticated user tasks with filters, sorting, pagination, and stats',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Case-insensitive search by title' },
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['All', 'Pending', 'In Progress', 'Completed'] } },
          { name: 'priority', in: 'query', schema: { type: 'string', enum: ['All', 'Low', 'Medium', 'High'] } },
          { name: 'sortBy', in: 'query', schema: { type: 'string', enum: ['createdAt', 'due_date'], default: 'createdAt' } },
          { name: 'order', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'], default: 'desc' } },
          { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 10 } },
        ],
        responses: {
          200: {
            description: 'Paginated tasks with dashboard stats',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: {
                      type: 'object',
                      properties: {
                        tasks: { type: 'array', items: { $ref: '#/components/schemas/Task' } },
                        stats: { $ref: '#/components/schemas/TaskStats' },
                        pagination: { $ref: '#/components/schemas/Pagination' },
                      },
                    },
                  },
                },
              },
            },
          },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/tasks/{id}': {
      get: {
        tags: ['Tasks'],
        summary: 'Get a single task by ID (must belong to authenticated user)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: {
            description: 'Task retrieved',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { type: 'object', properties: { task: { $ref: '#/components/schemas/Task' } } },
                  },
                },
              },
            },
          },
          400: { description: 'Invalid task ID format' },
          401: { description: 'Unauthorized' },
          403: { description: 'Forbidden — task belongs to another user' },
          404: { description: 'Task not found' },
        },
      },
      put: {
        tags: ['Tasks'],
        summary: 'Update a task by ID (must belong to authenticated user)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateTaskRequest' } } },
        },
        responses: {
          200: { description: 'Task updated' },
          400: { description: 'Validation error or invalid ID' },
          401: { description: 'Unauthorized' },
          403: { description: 'Forbidden — task belongs to another user' },
          404: { description: 'Task not found' },
        },
      },
      delete: {
        tags: ['Tasks'],
        summary: 'Delete a task by ID (must belong to authenticated user)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Task deleted' },
          400: { description: 'Invalid ID format' },
          401: { description: 'Unauthorized' },
          403: { description: 'Forbidden — task belongs to another user' },
          404: { description: 'Task not found' },
        },
      },
    },
  },
};

module.exports = swaggerSpec;
