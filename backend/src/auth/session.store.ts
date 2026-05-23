import { Injectable } from "@nestjs/common";
import { randomBytes } from "crypto";

type SessionData = {
  userId: string;
  createdAt: number;
};

@Injectable()
export class SessionStore {
  private readonly sessions = new Map<string, SessionData>();

  create(userId: string) {
    const sessionId = randomBytes(32).toString("hex");
    this.sessions.set(sessionId, { userId, createdAt: Date.now() });
    return sessionId;
  }

  getUserId(sessionId: string) {
    return this.sessions.get(sessionId)?.userId ?? null;
  }

  delete(sessionId: string) {
    this.sessions.delete(sessionId);
  }
}
