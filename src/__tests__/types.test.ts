import { ValidationError, AuthenticationError, RateLimitError } from '../types';

describe('SiloWorker Types', () => {
  describe('Error Classes', () => {
    it('should create ValidationError', () => {
      const error = new ValidationError('Test validation error', { field: 'name' });
      
      expect(error).toBeInstanceOf(ValidationError);
      expect(error.message).toBe('Test validation error');
      expect(error.statusCode).toBe(400);
      expect(error.code).toBe('VALIDATION_ERROR');
      expect(error.details).toEqual({ field: 'name' });
    });

    it('should create AuthenticationError', () => {
      const error = new AuthenticationError('Invalid API key');
      
      expect(error).toBeInstanceOf(AuthenticationError);
      expect(error.message).toBe('Invalid API key');
      expect(error.statusCode).toBe(401);
      expect(error.code).toBe('AUTHENTICATION_ERROR');
    });

    it('should create RateLimitError', () => {
      const error = new RateLimitError();
      
      expect(error).toBeInstanceOf(RateLimitError);
      expect(error.message).toBe('Rate limit exceeded');
      expect(error.statusCode).toBe(429);
      expect(error.code).toBe('RATE_LIMIT_ERROR');
    });
  });
});
