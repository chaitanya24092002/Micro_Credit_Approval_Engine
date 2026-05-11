import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Micro-Credit Approval Engine API',
      version: '1.0.0',
      description: 'Rule-based credit scoring and loan evaluation REST API',
    },
    servers: [{ url: 'http://localhost:5000' }],
    paths: {
      '/api/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Register user',
          security: [],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name', 'email', 'password'],
                  properties: {
                    name: { type: 'string' },
                    email: { type: 'string' },
                    password: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: { '201': { description: 'Created' } },
        },
      },
      '/api/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Login',
          security: [],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthLogin' } } },
          },
          responses: { '200': { description: 'OK' } },
        },
      },
      '/api/auth/me': {
        get: {
          tags: ['Auth'],
          summary: 'Current user',
          responses: { '200': { description: 'OK' } },
        },
      },
      '/api/loan/apply': {
        post: {
          tags: ['Loans'],
          summary: 'Submit loan application',
          requestBody: {
            required: true,
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/LoanApplicationInput' } },
            },
          },
          responses: { '201': { description: 'Created' } },
        },
      },
      '/api/loan/history': {
        get: {
          tags: ['Loans'],
          summary: 'Application history',
          parameters: [
            { name: 'search', in: 'query', schema: { type: 'string' } },
            { name: 'decision', in: 'query', schema: { type: 'string' } },
            { name: 'riskCategory', in: 'query', schema: { type: 'string' } },
          ],
          responses: { '200': { description: 'OK' } },
        },
      },
      '/api/loan/stats': {
        get: {
          tags: ['Loans'],
          summary: 'Dashboard statistics',
          responses: { '200': { description: 'OK' } },
        },
      },
      '/api/loan/export/csv': {
        get: {
          tags: ['Loans'],
          summary: 'Export applications CSV',
          responses: { '200': { description: 'CSV file' } },
        },
      },
      '/api/loan/{id}/report/pdf': {
        get: {
          tags: ['Loans'],
          summary: 'Download PDF report',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'PDF file' } },
        },
      },
      '/api/rules': {
        get: {
          tags: ['Rules'],
          summary: 'List rule configurations',
          responses: { '200': { description: 'OK' } },
        },
      },
      '/api/rules/{id}': {
        put: {
          tags: ['Rules'],
          summary: 'Update rule configuration (admin)',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'OK' } },
        },
      },
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        LoanApplicationInput: {
          type: 'object',
          required: [
            'applicantName',
            'monthlyIncome',
            'monthlyExpense',
            'existingLoans',
            'creditHistoryMonths',
            'defaults',
            'requestedLoanAmount',
            'tenureMonths',
          ],
          properties: {
            applicantName: { type: 'string' },
            monthlyIncome: { type: 'number' },
            monthlyExpense: { type: 'number' },
            existingLoans: { type: 'integer' },
            creditHistoryMonths: { type: 'integer' },
            defaults: { type: 'integer' },
            requestedLoanAmount: { type: 'number' },
            tenureMonths: { type: 'integer' },
          },
        },
        AuthLogin: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string' },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: [],
};

export const swaggerSpec = swaggerJsdoc(options);
