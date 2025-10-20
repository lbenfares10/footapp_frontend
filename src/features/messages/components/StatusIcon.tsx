import React from "react";
import Ionicons from "react-native-vector-icons/Ionicons";
import { palette } from "../../../shared/styles/theme";

export type MsgStatus = "pending" | "sent" | "delivered" | "read";

export default function StatusIcon({ status }: { status?: MsgStatus }) {
  if (!status) return null;
  if (status === "pending") return <Ionicons name="time-outline" size={14} color={palette.secondary} />;
  if (status === "sent") return <Ionicons name="checkmark" size={14} color={palette.secondary} />;
  if (status === "delivered") return <Ionicons name="checkmark-done" size={14} color={palette.text.secondary} />;
  if (status === "read") return <Ionicons name="checkmark-done" size={14} color={palette.info} />;
  return null;
}
