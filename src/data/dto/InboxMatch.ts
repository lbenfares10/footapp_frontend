import { User } from "./User";

/**
 * DTO optimisé pour Inbox - contient seulement les champs nécessaires
 * pour l'affichage des conversations/matchs dans la boîte de réception
 */
export interface InboxMatch {
    id: number;
    format: string;
    dateHeure: string;
    terrain: {
        nom?: string;
        adresse?: string;
    } | null;
    participants: User[];
}
