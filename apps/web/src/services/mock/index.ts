/**
 * Mock service barrel — facade cho UI.
 * UI chỉ gọi thông qua service này, sau này dễ thay bằng API thật.
 */

import { agentMockService } from "./agent.mock-service";
import { authMockService } from "./auth.mock-service";
import { gamesMockService } from "./games.mock-service";
import { lessonsMockService } from "./lessons.mock-service";
import { progressMockService } from "./progress.mock-service";

export const mockService = {
  auth: authMockService,
  lessons: lessonsMockService,
  games: gamesMockService,
  agent: agentMockService,
  progress: progressMockService,
};

export type MockService = typeof mockService;
