/** Base class for HTTP-mapped domain errors. */
export class ApiError extends Error {
  readonly statusCode: number;
  readonly code: string;

  constructor(statusCode: number, code: string, message: string) {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
    this.code = code;
  }
}

export class InvalidUrlError extends ApiError {
  constructor(message = 'Invalid URL') {
    super(400, 'invalid_url', message);
  }
}

export class ExtractionFailedError extends ApiError {
  constructor(message = 'Unable to extract metadata from target page') {
    super(422, 'extraction_failed', message);
  }
}

export class TooManyConcurrentRequestsError extends ApiError {
  constructor(message = 'Too many concurrent requests. Please try again shortly.') {
    super(429, 'concurrency_limit', message);
  }
}

export class UpstreamTimeoutError extends ApiError {
  constructor(message = 'Upstream source timed out') {
    super(504, 'upstream_timeout', message);
  }
}
