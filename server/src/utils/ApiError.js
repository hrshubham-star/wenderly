// Custom error carrying an HTTP status code; thrown from controllers
// and turned into a JSON response by the central error handler.
export default class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}
