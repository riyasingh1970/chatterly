import { useEffect } from "react";

function Toast({ message, type, onClose }) {
  // Automatically hide toast after 3 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);

    return () => clearTimeout(timer);
  }, [onClose]);

  // Don't display anything if message is empty
  if (!message) return null;

  // Different styles for different notification types
  const styles = {
    success: "bg-green-100 text-green-800 border-green-500",
    error: "bg-red-100 text-red-800 border-red-500",
    info: "bg-blue-100 text-blue-800 border-blue-500",
  };

  // Different icons
  const icons = {
    success: "✓",
    error: "✕",
    info: "ⓘ",
  };

  return (
    <div
      className={`fixed bottom-5 right-5 z-50 flex items-center gap-3
      p-4 rounded-lg border-l-4 shadow-lg min-w-[280px]
      ${styles[type] || styles.info}`}
    >
      {/* Icon */}
      <span className="text-xl font-bold">{icons[type] || icons.info}</span>

      {/* Message */}
      <p className="flex-1 font-medium">{message}</p>

      {/* Close Button */}
      <button onClick={onClose} className="font-bold text-lg hover:opacity-60">
        ×
      </button>
    </div>
  );
}

export default Toast;
