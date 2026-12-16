import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';

/** Vigencia del CAPTCHA: 10 minutos. */
export const CAPTCHA_TTL_SECONDS = 10 * 60;

export interface CaptchaGenerado {
  captchaId: string;
  question: string;
  visualText: string;
  expiresIn: number;
}

export type ResultadoCaptcha = 'ok' | 'expired' | 'incorrect';

interface CaptchaEntry {
  answer: string;
  expiresAt: number;
}

@Injectable()
export class CaptchaService {
  private store = new Map<string, CaptchaEntry>();

  generateCaptcha(): CaptchaGenerado {
    this.cleanExpired();

    const num1 = Math.floor(Math.random() * 12) + 1;
    const num2 = Math.floor(Math.random() * 9) + 1;
    const isSum = Math.random() > 0.3;

    let question = '';
    let answer = 0;

    if (isSum) {
      question = `${num1} + ${num2}`;
      answer = num1 + num2;
    } else {
      const high = Math.max(num1, num2);
      const low = Math.min(num1, num2);
      question = `${high} - ${low}`;
      answer = high - low;
    }

    const captchaId = randomUUID();
    this.store.set(captchaId, {
      answer: answer.toString(),
      expiresAt: Date.now() + CAPTCHA_TTL_SECONDS * 1000,
    });

    return {
      captchaId,
      question: `¿Cuánto es ${question}?`,
      visualText: `${question} = ?`,
      expiresIn: CAPTCHA_TTL_SECONDS,
    };
  }

  /** El captcha se consume siempre: se elimina antes de comparar la respuesta. */
  validateCaptcha(captchaId: string, userAnswer: string): ResultadoCaptcha {
    this.cleanExpired();
    if (!captchaId) return 'expired';

    const entry = this.store.get(captchaId);
    if (!entry) return 'expired';

    // Un solo uso, incluso si la respuesta está vacía o es incorrecta.
    this.store.delete(captchaId);

    if (Date.now() > entry.expiresAt) return 'expired';
    if (!userAnswer || !userAnswer.trim()) return 'incorrect';

    return entry.answer.trim() === userAnswer.trim() ? 'ok' : 'incorrect';
  }

  private cleanExpired() {
    const now = Date.now();
    for (const [id, entry] of this.store.entries()) {
      if (now > entry.expiresAt) {
        this.store.delete(id);
      }
    }
  }
}
