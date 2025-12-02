import React from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useTheme } from "../../../shared/theme/provider";

export type MsgStatus = "pending" | "sent" | "delivered" | "read";

export default function StatusIcon({ status }: { status?: MsgStatus }) {
  const { theme } = useTheme();

  if (!status) return null;
  if (status === "pending") return <Ionicons name="time-outline" size={14} color={theme.colors.text.muted} />;
  if (status === "sent") return <Ionicons name="checkmark" size={14} color={theme.colors.text.muted} />;
  if (status === "delivered") return <Ionicons name="checkmark-done" size={14} color={theme.colors.text.secondary} />;
  if (status === "read") return <Ionicons name="checkmark-done" size={14} color={theme.colors.status.info} />;
  return null;
}
