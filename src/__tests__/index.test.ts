import { ValidationError } from '../types';

// Mock the HTTP client to avoid node-fetch issues
jest.mock('../http', () => ({
  HttpClient: jest.fn().mockImplementation((config) => {
    if (!config.apiKey) {
      throw new ValidationError('API key is required');
    }
    return {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn()
    };
  })
}));

describe('SiloWorker SDK', () => {
  describe('Constructor', () => {
    it('should throw error without API key', () => {
      // Import here to avoid node-fetch issues during module loading
      const { SiloWorker } = require('../index');
      expect(() => new SiloWorker('')).toThrow(ValidationError);
    });
  });

  describe('SDK Version', () => {
    it('should return version', () => {
      const { SiloWorker } = require('../index');
      expect(SiloWorker.version).toBe('1.0.0');
    });
  });
});
