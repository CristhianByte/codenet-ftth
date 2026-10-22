import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';

interface CaptchaEntry {
  answer: string;
  expiresAt: number;
}

@Injectable()
export class CaptchaService {
  private store = new Map<string, CaptchaEntry>();

  generateCaptcha(): { captchaId: string; question: string; visualText: string } {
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
    // 5 minutos de validez
    this.store.set(captchaId, {
      answer: answer.toString(),
      expiresAt: Date.now() + 5 * 60 * 1000,
    });

    return {
      captchaId,
      question: `¿Cuánto es ${question}?`,
      visualText: `${question} = ?`,
    };
  }

  validateCaptcha(captchaId: string, userAnswer: string): boolean {
    this.cleanExpired();
    if (!captchaId || !userAnswer) return false;

    const entry = this.store.get(captchaId);
    if (!entry) return false;

    // Eliminar tras un uso para evitar repetición
    this.store.delete(captchaId);

    if (Date.now() > entry.expiresAt) return false;

    return entry.answer.trim().toLowerCase() === userAnswer.trim().toLowerCase();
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
