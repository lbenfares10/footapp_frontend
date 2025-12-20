import { NotificationDto } from '../../data/dto/Notification';
import { InAppNotification } from '../../data/types/InAppNotification';

export function mapToInAppNotification(dto: NotificationDto): InAppNotification {
  return {
    id: dto.id.toString(), // number -> string
    type: dto.type,
    title: dto.title,
    message: dto.message,
    read: dto.read,
    createdAt: new Date(dto.createdAt).getTime(), // string -> timestamp
    target: dto.matchId
    ? { screen: 'MatchDetails', params: { id: dto.matchId } }
    : undefined,  
    bannerVisible: true,
  };
}

export function mapToInAppNotifications(dtos: NotificationDto[]): InAppNotification[] {
  return dtos
    .map(mapToInAppNotification)
    .sort((a, b) => b.createdAt - a.createdAt);
}
