import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { DetailCard, EditableInfoRow } from '@/components/TaskDetail/EditableInfoRow';
import { useTheme } from '@/styles/createTheme';

interface ProjectCardProps {
  projectName: string | null;
  onPress: () => void;
}

export function ProjectCard({ projectName, onPress }: ProjectCardProps) {
  const theme = useTheme();

  return (
    <DetailCard>
      <EditableInfoRow
        icon="folder-outline"
        iconBackground={theme.colors.categoryContent}
        iconColor={theme.colors.categoryContentText}
        title="Project"
        value={projectName ?? 'Add to project'}
        onPress={onPress}
      />
    </DetailCard>
  );
}

interface TagPillsProps {
  tags: string[];
  onPress: () => void;
}

export function TagPills({ tags, onPress }: TagPillsProps) {
  const theme = useTheme();

  return (
  <>
    <EditableInfoRow
      icon="pricetag-outline"
      iconBackground={theme.colors.accentSky}
      iconColor={theme.colors.categoryEventText}
      title="Tags"
      onPress={onPress}
      valueNode={
        tags.length > 0 ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.xs }}>
            {tags.map((tag) => (
              <View
                key={tag}
                style={{
                  paddingHorizontal: theme.spacing.sm,
                  paddingVertical: 4,
                  borderRadius: theme.radii.full,
                  backgroundColor: theme.colors.primaryMuted,
                }}
              >
                <Text style={{ ...theme.typography.caption, textTransform: 'none', color: theme.colors.primary }}>
                  {tag}
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={{ ...theme.typography.body, color: theme.colors.textMuted }}>Add tags</Text>
        )
      }
    />
  </>
  );
}

interface NotesPreviewRowProps {
  notes: string;
  onPress: () => void;
}

export function NotesPreviewRow({ notes, onPress }: NotesPreviewRowProps) {
  const theme = useTheme();
  const preview = notes.trim() || 'Add notes';

  return (
    <EditableInfoRow
      icon="document-text-outline"
      iconBackground={theme.colors.accentLavender}
      iconColor={theme.colors.categoryContentText}
      title="Notes"
      value={preview}
      onPress={onPress}
    />
  );
}

interface SimpleDetailRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  iconBackground: string;
  iconColor: string;
  title: string;
  value: string;
  onPress?: () => void;
}

export function SimpleDetailRow(props: SimpleDetailRowProps) {
  return <EditableInfoRow {...props} />;
}

export function SectionLabel({ children }: { children: string }) {
  const theme = useTheme();
  return (
    <Text
      style={{
        marginHorizontal: theme.spacing.lg,
        ...theme.typography.label,
        color: theme.colors.textSecondary,
      }}
    >
      {children}
    </Text>
  );
}

export function AddProjectHint({ onPress }: { onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable onPress={onPress} style={{ paddingHorizontal: theme.spacing.lg, paddingVertical: theme.spacing.sm }}>
      <Text style={{ ...theme.typography.bodySmall, color: theme.colors.primary }}>Link to a project</Text>
    </Pressable>
  );
}
