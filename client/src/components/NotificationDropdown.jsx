
import { useMutation } from "@tanstack/react-query";
import { useNotifications } from "../context/NotificationContext.jsx";
import apiClient from "../services/apiClient.js";

export default function NotificationItem({ notification }) {
  const { state, dispatch } = useNotifications();

  const mutation = useMutation({
    mutationFn: async (id) => {
      return apiClient.patch(`/api/notifications/${id}/read`);
    },

    onMutate: async (id) => {
      // Save previous state for rollback
      const previousNotifications = state.notifications;

      // Optimistically mark notification as read
      dispatch({
        type: "MARK_READ",
        payload: id,
      });

      return { previousNotifications };
    },

    onError: (error, id, context) => {
      console.error("Failed to mark notification as read:", error);

      // Restore previous notification state
      if (context?.previousNotifications) {
        dispatch({
          type: "LOAD_NOTIFICATIONS",
          payload: context.previousNotifications,
        });
      }
    },
  });

  const handleClick = () => {
    if (!notification.isRead && !mutation.isPending) {
      mutation.mutate(notification.id);
    }
  };

  return (
    <div
      onClick={handleClick}
      role="button"
      tabIndex={notification.isRead ? -1 : 0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleClick();
        }
      }}
      style={{
        padding: "12px",
        borderBottom: "1px solid #eee",
        backgroundColor: notification.isRead ? "#fff" : "#eff6ff",
        cursor: notification.isRead ? "default" : "pointer",
        display: "flex",
        flexDirection: "column",
        gap: "6px",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span style={{ fontSize: "14px" }}>
          {notification.message}
        </span>

        {!notification.isRead && (
          <span
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              backgroundColor: "#2563eb",
              flexShrink: 0,
            }}
          />
        )}
      </div>

      <small style={{ color: "#888" }}>
        {new Date(notification.createdAt).toLocaleString()}
      </small>
    </div>
  );
}
