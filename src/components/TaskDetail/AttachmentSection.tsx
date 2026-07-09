import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { DetailCard, EditableInfoRow } from '@/components/TaskDetail/EditableInfoRow';
import { useTheme } from '@/styles/createTheme';
import type { FileAsset } from '@/types/entities';

interface AttachmentSectionProps {
  attachments: FileAsset[];
  onAdd?: () => void;
  onPressAttachment?: (attachment: FileAsset) => void;
}

export function AttachmentSection({ attachments, onAdd, onPressAttachment }: AttachmentSectionProps) {
  const theme = useTheme();
  const countLabel =
    attachments.length === 0
      ? 'No attachments'
      : attachments.length === 1
        ? '1 attachment'
        : `${attachments.length} attachments`;

  return (
    <DetailCard>
      <EditableInfoRow
        icon="attach-outline"
        iconBackground={theme.colors.accentMint}
        iconColor={theme.colors.categoryFocusText}
        title="Attachments"
        value={countLabel}
        onPress={onAdd}
      />
      {attachments.length > 0 ? (
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: theme.spacing.sm,
            paddingHorizontal: theme.spacing.lg,
            paddingBottom: theme.spacing.lg,
          }}
        >
          {attachments.map((attachment) => (
            <Pressable
              key={attachment.id}
              onPress={() => onPressAttachment?.(attachment)}
              style={{
                width: 72,
                height: 72,
                borderRadius: theme.radii.lg,
                backgroundColor: theme.colors.backgroundSecondary,
                borderWidth: 1,
                borderColor: theme.colors.border,
                alignItems: 'center',
                justifyContent: 'center',
                padding: theme.spacing.xs,
              }}
            >
              <Ionicons color={theme.colors.primary} name="document-outline" size={24} />
              <Text numberOfLines={2} style={{ ...theme.typography.caption, fontSize: 9, textTransform: 'none', color: theme.colors.textMuted, textAlign: 'center' }}>
                {attachment.name ?? 'File'}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </DetailCard>
  );
}
