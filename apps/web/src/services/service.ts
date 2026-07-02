/**
 * Service layer facade.
 *
 * Ở giai đoạn hiện tại: gọi thẳng mock service.
 * Sau này có backend FastAPI: swap implementation tại đây,
 * UI không cần sửa nhiều.
 *
 *   - useAuthService() -> vẫn dùng như cũ
 *   - Bên trong đổi từ `mockService.auth.xxx` sang `apiService.auth.xxx`
 */

import { mockService } from "./mock";

// Tạm thời dùng mock; sau khi có FastAPI thì swap sang real impl.
export const service = mockService;