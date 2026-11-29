// Shared test setup. `server-only` throws outside a React Server environment,
// so it is stubbed for unit/integration tests that import server modules.
import { vi } from "vitest";

vi.mock("server-only", () => ({}));
