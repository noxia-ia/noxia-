export type ChatActionState =
  | { status: "error" | "not_configured" | "insufficient_credits"; message: string; conversationId?: string }
  | { status: "success"; conversationId: string };

export interface ChatMessageView {
  id: string;
  role: "user" | "assistant";
  content: string;
  status: "pending" | "completed" | "failed";
  error: string | null;
}
