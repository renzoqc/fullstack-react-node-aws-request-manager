export interface RecaptchaVerificationResponse {
  success: boolean;
  challenge_ts?: string;
  hostname?: string;
  score?: number;
  action?: string;
  'error-codes'?: string[];
}

export async function verifyRecaptcha(
  token: string,
  secretKey: string,
  minScore: number = 0.5
): Promise<{ valid: boolean; score?: number; error?: string }> {
  try {
    const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `secret=${secretKey}&response=${token}`,
    });

    const data = await response.json() as RecaptchaVerificationResponse;

    if (!data.success) {
      return {
        valid: false,
        error: `reCAPTCHA verification failed: ${data['error-codes']?.join(', ') || 'Unknown error'}`,
      };
    }

    if (data.score !== undefined && data.score < minScore) {
      return {
        valid: false,
        score: data.score,
        error: `reCAPTCHA score too low: ${data.score} (minimum: ${minScore})`,
      };
    }

    return {
      valid: true,
      score: data.score,
    };
  } catch (error) {
    console.error('reCAPTCHA verification error:', error);
    return {
      valid: false,
      error: 'Failed to verify reCAPTCHA token',
    };
  }
}

