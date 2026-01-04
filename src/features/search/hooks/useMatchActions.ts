import { useCallback } from "react";
import { annulerDemande, annulerParticipation, participateInMatch, proposeBall } from "../api";
import { useToast } from "../../../shared/toast/ToastProvider";
import { useTranslation } from "../../../shared/locales/provider";

export const useMatchActions = (userId: number | null, onRefresh: () => Promise<void>) => {

  const toast = useToast();
  const { t } = useTranslation();
  const handleParticipate = useCallback(async (matchId: number, hasBallon: boolean) => {
    try {
      if (!userId) {
        toast.error(t.search.actions.loginRequired);
        return;
      }

      const status = await participateInMatch(matchId, userId);

      const participationMsg =
        status === "pending"
          ? t.search.actions.participationPending
          : t.search.actions.participationAdded;

      if (hasBallon) {
        toast.success(status === "pending" ? t.search.actions.requestPending : t.search.actions.participationRegistered);
        await onRefresh();
        return;
      }

      toast.showActionToast({
        message: participationMsg + "\n\n" + t.search.actions.ballQuestion,
        type: status === "pending" ? "info" : "success",
        actions: [
          { label: t.search.actions.no, onPress: () => { }, variant: "secondary" },
          {
            label: t.search.actions.yesPropose,
            onPress: async () => {
              try {
                await proposeBall(matchId, userId);
                toast.success(t.search.actions.ballProposalSuccess);
                await onRefresh();
              } catch (err: any) {
                toast.error(err?.message ?? t.search.actions.actionFailed);
              }
            },
          },
        ]
      });

      await onRefresh();
    } catch (e: any) {
      // 👈 ta logique d'erreur existante
      toast.error(e?.message ?? t.search.actions.actionFailed);
    }
  }, [userId, onRefresh]);

  const handleCancelParticipation = useCallback(async (matchId: number) => {
    if (!userId) {
      toast.error(t.search.details.errors.sessionRequired);
      return;
    }

    toast.showActionToast({
      message: t.search.actions.confirmCancelParticipation,
      type: "warning",
      actions: [
        { label: t.search.details.mvp.cancel, onPress: () => { }, variant: "secondary" },
        {
          label: t.search.userMatchAction.cancelParticipation,
          onPress: async () => {
            try {
              await annulerParticipation(matchId, userId);
              toast.success(t.search.actions.participationCancelled);
              await onRefresh();
            } catch (e: any) {
              // 👈 HIERARCHIE des messages backend
              const msg = e?.response?.data?.message ??
                e?.response?.data ??
                e?.message ??
                t.search.actions.unknownError;

              toast.error(String(msg));
            }
          },
        },
      ]
    });
  }, [userId, onRefresh, toast, t]);

  const handleCancelRequest = useCallback(async (matchId: number) => {
    if (!userId) {
      toast.error(t.search.details.errors.sessionRequired);
      return;
    }

    toast.showActionToast({
      message: t.search.actions.confirmCancelRequest,
      type: "warning",
      actions: [
        { label: t.search.details.mvp.cancel, onPress: () => { }, variant: "secondary" },
        {
          label: t.search.userMatchAction.cancelRequest,
          onPress: async () => {
            try {
              await annulerDemande(matchId, userId);
              toast.success(t.search.actions.requestCancelled);
              await onRefresh();
            } catch (e: any) {
              const msg = e?.response?.data?.message ??
                e?.response?.data ??
                e?.message ??
                t.search.actions.unknownError;

              toast.error(String(msg));
            }
          },
        },
      ]
    });
  }, [userId, onRefresh, toast, t]);

  return { handleParticipate, handleCancelParticipation, handleCancelRequest };
};
