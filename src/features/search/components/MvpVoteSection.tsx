import React, { useState, useCallback, useMemo } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Modal,
    ScrollView,
    Image,
} from "react-native";
import { MaterialIcons, Ionicons } from "@expo/vector-icons";

// Provider / hooks
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";
import { useToast } from "../../../shared/toast/ToastProvider";
import type { Match } from "../../../data/dto/Match";
import type { User } from "../../../data/dto/User";

interface MvpVoteSectionProps {
    data: Match;
    canVote: boolean;
    hasVoted: boolean;
    mvpFinalized: boolean;
    voteCandidates: User[];
    onVote: (targetId: number) => Promise<void>;
    showAlways?: boolean; // Afficher même si pas de votes
}

export default function MvpVoteSection({
    data,
    canVote,
    hasVoted,
    mvpFinalized,
    voteCandidates,
    onVote,
    showAlways = false,
}: MvpVoteSectionProps) {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const toast = useToast();
    const styles = useMemo(() => createStyles(theme), [theme]);

    const [showVoteModal, setShowVoteModal] = useState(false);
    const [voting, setVoting] = useState(false);

    const handleVote = useCallback(
        async (targetId: number) => {
            try {
                setVoting(true);
                await onVote(targetId);
                setShowVoteModal(false);
            } catch (error) {
                // Error is already handled in the parent component
            } finally {
                setVoting(false);
            }
        },
        [onVote]
    );

    const shouldShowSection = canVote || hasVoted || mvpFinalized || showAlways;

    if (!shouldShowSection) {
        return null; // Don't render anything if no voting state applies
    }

    return (
        <>
            {/* === VOTE MVP === */}
            {canVote && (
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>{t.search.details.mvp.title}</Text>
                    <Text style={styles.sub}>
                        {t.search.details.mvp.subtitle}
                    </Text>
                    <TouchableOpacity
                        style={styles.voteButton}
                        onPress={() => setShowVoteModal(true)}
                        activeOpacity={0.8}
                    >
                        <Ionicons
                            name="trophy-outline"
                            size={20}
                            color={theme.colors.accent.onAccent}
                        />
                        <Text style={styles.voteButtonText}>{t.search.details.mvp.voteButton}</Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* Vote déjà effectué */}
            {hasVoted && (
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>{t.search.details.mvp.voted.title}</Text>
                    <Text style={styles.sub}>
                        {t.search.details.mvp.voted.subtitle}
                    </Text>
                    <View style={styles.votedIndicator}>
                        <Ionicons
                            name="checkmark-circle"
                            size={24}
                            color={theme.colors.status.success}
                        />
                        <Text style={styles.votedText}>{t.search.details.mvp.success}</Text>
                    </View>
                </View>
            )}

            {/* MVP finalisé automatiquement */}
            {mvpFinalized && data.mvpWinners && data.mvpWinners.length > 0 && (
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>{t.search.details.mvp.closed.title}</Text>
                    {data.mvpWinners.map((winner, index) => (
                        <View key={winner.id} style={styles.winnerContainer}>
                            <Ionicons
                                name="trophy"
                                size={32}
                                color={theme.colors.status.success}
                            />
                            <View style={styles.winnerInfo}>
                                <Text style={styles.winnerText}>
                                    {data.mvpWinners && data.mvpWinners.length === 1
                                        ? t.search.details.mvp.closed.winner
                                            .replace('{name}', `${winner.prenom} ${winner.nom}`)
                                            .replace('{votes}', (data.mvpVotes?.find(v => v.userId === winner.id)?.voteCount || 0).toString())
                                        : `${index + 1}. ${winner.prenom} ${winner.nom} (${data.mvpVotes?.find(v => v.userId === winner.id)?.voteCount || 0} vote(s))`
                                    }
                                </Text>
                            </View>
                        </View>
                    ))}
                </View>
            )}

            {/* Match terminé mais vote pas encore finalisé */}
            {showAlways && !canVote && !hasVoted && !mvpFinalized && (
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>{t.search.details.mvp.title}</Text>
                    <Text style={styles.sub}>
                        Le vote pour déterminer le MVP est en cours. Les résultats seront disponibles dans 24h après la fin du match.
                    </Text>
                </View>
            )}

            {/* Match terminé sans votes ou sans gagnants */}
            {showAlways && !canVote && !hasVoted && mvpFinalized && (!data.mvpWinners || data.mvpWinners.length === 0) && (
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>{t.search.details.mvp.closed.title}</Text>
                    <Text style={styles.sub}>
                        {t.search.details.mvp.closed.noWinner}
                    </Text>
                </View>
            )}

            {/* Modal de vote */}
            <Modal
                visible={showVoteModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowVoteModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>{t.search.details.mvp.voteModalTitle}</Text>

                        <ScrollView style={{ maxHeight: 300 }}>
                            {voteCandidates.map((p: any) => (
                                <TouchableOpacity
                                    key={p.id}
                                    style={styles.candidateRow}
                                    onPress={() => handleVote(p.id)}
                                    disabled={voting}
                                >
                                    <View style={styles.avatarWrapper}>
                                        {p.photoUrl ? (
                                            <Image
                                                source={{ uri: p.photoUrl }}
                                                style={styles.avatarSmall}
                                            />
                                        ) : (
                                            <View style={[styles.avatarSmall, styles.avatarFallback]}>
                                                <MaterialIcons
                                                    name="person"
                                                    size={20}
                                                    color={theme.colors.text.inverse}
                                                />
                                            </View>
                                        )}
                                    </View>

                                    <Text style={styles.candidateName}>
                                        {p.prenom} {p.nom}
                                    </Text>

                                    <Ionicons
                                        name="chevron-forward"
                                        size={20}
                                        color={theme.colors.text.muted}
                                    />
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        <TouchableOpacity
                            style={styles.closeButton}
                            onPress={() => setShowVoteModal(false)}
                        >
                            <Text style={styles.closeButtonText}>{t.search.details.mvp.cancel}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </>
    );
}

// --- styles ---
const createStyles = (theme: Theme) =>
    StyleSheet.create({
        // cards
        card: {
            backgroundColor: theme.colors.bg.surface,
            borderRadius: 16,
            padding: 16,
            marginBottom: 16,
            borderWidth: 1,
            borderColor: theme.colors.border.default,
        },

        cardTitle: {
            fontSize: 18,
            fontWeight: "600",
            color: theme.colors.text.primary,
            marginBottom: 12,
        },

        sub: {
            color: theme.colors.text.secondary,
            fontSize: 13,
        },

        voteButton: {
            marginTop: 12,
            backgroundColor: theme.colors.accent.default,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 12,
            borderRadius: 12,
        },

        voteButtonText: {
            color: theme.colors.accent.onAccent,
            fontWeight: "600",
            marginLeft: 8,
        },

        votedIndicator: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            marginTop: 12,
            paddingVertical: 8,
            paddingHorizontal: 16,
            backgroundColor: theme.colors.status.success,
            borderRadius: 12,
        },

        votedText: {
            color: theme.colors.bg.surface,
            fontWeight: "600",
            marginLeft: 8,
        },

        winnerContainer: {
            flexDirection: "row",
            alignItems: "center",
            marginTop: 12,
            padding: 16,
            backgroundColor: theme.colors.status.success,
            borderRadius: 12,
        },

        winnerInfo: {
            flex: 1,
            marginLeft: 12,
        },

        winnerText: {
            color: theme.colors.bg.surface,
            fontSize: 16,
            fontWeight: "600",
        },

        modalOverlay: {
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "center",
            alignItems: "center",
            padding: 24,
            zIndex: 999,
        },

        modalContent: {
            backgroundColor: theme.colors.bg.surface,
            borderRadius: 16,
            padding: 16,
            width: "100%",
            maxHeight: "80%",
        },

        modalTitle: {
            fontSize: 18,
            fontWeight: "700",
            color: theme.colors.text.primary,
            marginBottom: 16,
            textAlign: "center",
        },

        candidateRow: {
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 12,
            borderBottomWidth: 1,
            borderBottomColor: theme.colors.border.muted,
        },

        avatarWrapper: {
            position: "relative",
        },

        avatarSmall: {
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: theme.colors.bg.surface,
        },

        avatarFallback: {
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: theme.colors.accent.default,
        },

        candidateName: {
            flex: 1,
            marginLeft: 12,
            fontSize: 16,
            color: theme.colors.text.primary,
            fontWeight: "500",
        },

        closeButton: {
            marginTop: 16,
            alignItems: "center",
            paddingVertical: 12,
        },

        closeButtonText: {
            color: theme.colors.text.secondary,
            fontWeight: "600",
        },
    });
