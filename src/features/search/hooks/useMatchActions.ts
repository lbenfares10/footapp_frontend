import { useCallback } from "react";
import { Alert } from "react-native";
import { annulerDemande, annulerParticipation, participateInMatch, proposeBall } from "../api"; 

export const useMatchActions = (userId: number | null, onRefresh: () => Promise<void>) => {
  
    const handleParticipate = useCallback(async (matchId: number, hasBallon: boolean) => {
    try {
      if (!userId) {
        Alert.alert("Connexion requise", "Vous devez être connecté pour participer.");
        return;
      }

      const status = await participateInMatch(matchId, userId);

      const participationMsg =
        status === "pending"
          ? "Votre demande de participation est en attente de validation par le créateur du match."
          : "Vous avez été ajouté au match.";

      if (hasBallon) {
        Alert.alert(
          status === "pending" ? "Demande en attente" : "Participation enregistrée",
          participationMsg
        );
        await onRefresh();
        return;
      }

      Alert.alert(
        status === "pending" ? "Demande en attente" : "Participation enregistrée",
        participationMsg +
          "\n\nLe créateur n'a pas indiqué de ballon pour ce match. Peux-tu en apporter un ?",
        [
          { text: "Non", style: "cancel" },
          {
            text: "Oui, je propose",
            onPress: async () => {
              try {
                await proposeBall(matchId, userId);
                Alert.alert("Merci !", "Ta proposition de ballon a été enregistrée.");
                await onRefresh();
              } catch (err: any) {
                Alert.alert("Erreur", err?.message ?? "Action échouée.");
              }
            },
          },
        ]
      );

      await onRefresh();
    } catch (e: any) {
      // 👈 ta logique d'erreur existante
      Alert.alert("Erreur", e?.message ?? "Action échouée.");
    }
  }, [userId, onRefresh]);

  const handleCancelParticipation = useCallback(async (matchId: number) => {
    if (!userId) {
      Alert.alert("Connexion requise", "Vous devez être connecté.");
      return;
    }

    Alert.alert(
      "Confirmer l'annulation",
      "Voulez-vous vraiment annuler votre participation ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Oui, annuler",
          style: "destructive",
          onPress: async () => {
            try {
              await annulerParticipation(matchId, userId);
              Alert.alert("Annulé", "Votre participation a été annulée.");
              await onRefresh();
            } catch (e: any) {
                // 👈 HIERARCHIE des messages backend
                const msg = e?.response?.data?.message ?? 
                            e?.response?.data ?? 
                            e?.message ?? 
                            "Erreur inconnue";
                            
                Alert.alert("Erreur", String(msg));
            }
          },
        },
      ]
    );
  }, [userId, onRefresh]);

  const handleCancelRequest = useCallback(async (matchId: number) => {
    if (!userId) {
      Alert.alert("Connexion requise", "Vous devez être connecté.");
      return;
    }

    Alert.alert(
      "Confirmer",
      "Voulez-vous annuler votre demande de participation ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Oui, annuler",
          onPress: async () => {
            try {
              await annulerDemande(matchId, userId);
              Alert.alert("Annulé", "Votre demande a été annulée.");
              await onRefresh();
            } catch (e: any) {
              const msg = e?.response?.data?.message ?? 
                            e?.response?.data ?? 
                            e?.message ?? 
                            "Erreur inconnue";
                            
              Alert.alert("Erreur", String(msg));
            }
          },
        },
      ]
    );
  }, [userId, onRefresh]);

  return { handleParticipate, handleCancelParticipation, handleCancelRequest };
};
