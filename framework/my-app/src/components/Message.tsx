export type MessageStatus = "idle" | "error" | "success";

export const Message = ({ text, status }: { text: string; status: MessageStatus }) => (
  <p
    className={status === "idle" || !text ? "message" : `message message--${status}`}
    id="message"
    role="alert"
    aria-live="polite"
  >
    {status === "idle" ? "" : text}
  </p>
);
