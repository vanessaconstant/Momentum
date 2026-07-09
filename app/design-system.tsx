import { Ionicons } from '@expo/vector-icons';
import { ReactNode, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Badge,
  BottomNav,
  Button,
  Card,
  CircularProgress,
  EmptyState,
  FloatingActionButton,
  IconButton,
  ListItem,
  LoadingSkeleton,
  LoadingSkeletonGroup,
  ProgressBar,
  SectionHeader,
  TaskCheckbox,
  TextArea,
  TextInput,
} from '@/components';
import { theme } from '@/styles/theme';

function PreviewSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <SectionHeader title={title} />
      <View style={styles.sectionContent}>{children}</View>
    </View>
  );
}

function Swatch({ name, color }: { name: string; color: string }) {
  return (
    <View style={styles.swatch}>
      <View style={[styles.swatchColor, { backgroundColor: color }]} />
      <Text style={styles.swatchLabel}>{name}</Text>
    </View>
  );
}

export default function DesignSystemPreviewScreen() {
  const [navActive, setNavActive] = useState('home');
  const [taskChecked, setTaskChecked] = useState(false);
  const [buttonLoading, setButtonLoading] = useState(false);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Design System</Text>
        <Text style={styles.pageSubtitle}>Momentum component preview</Text>

        <PreviewSection title="Colors">
          <View style={styles.swatchRow}>
            <Swatch color={theme.colors.primary} name="Primary" />
            <Swatch color={theme.colors.accentLavender} name="Lavender" />
            <Swatch color={theme.colors.accentMint} name="Mint" />
            <Swatch color={theme.colors.accentPeach} name="Peach" />
            <Swatch color={theme.colors.accentSky} name="Sky" />
          </View>
        </PreviewSection>

        <PreviewSection title="Buttons">
          <View style={styles.row}>
            <Button label="Primary" />
            <Button label="Secondary" variant="secondary" />
          </View>
          <View style={styles.row}>
            <Button label="Outline" variant="outline" />
            <Button label="Ghost" variant="ghost" />
          </View>
          <View style={styles.row}>
            <Button label="Small" size="sm" />
            <Button label="Large" size="lg" />
          </View>
          <View style={styles.row}>
            <Button disabled label="Disabled" />
            <Button
              label="Loading"
              loading={buttonLoading}
              onPress={() => {
                setButtonLoading(true);
                setTimeout(() => setButtonLoading(false), 1500);
              }}
            />
          </View>
          <Button fullWidth label="Full Width" />
        </PreviewSection>

        <PreviewSection title="Icon Buttons">
          <View style={styles.row}>
            <IconButton accessibilityLabel="Settings" icon="settings-outline" />
            <IconButton accessibilityLabel="Add" icon="add" variant="primary" />
            <IconButton accessibilityLabel="More" icon="ellipsis-horizontal" variant="ghost" />
            <IconButton accessibilityLabel="Loading" icon="refresh" loading />
            <IconButton accessibilityLabel="Disabled" disabled icon="heart-outline" />
          </View>
        </PreviewSection>

        <PreviewSection title="Cards">
          <Card variant="elevated">
            <Text style={styles.cardText}>Elevated card with shadow</Text>
          </Card>
          <Card style={styles.gapTop} variant="outlined">
            <Text style={styles.cardText}>Outlined card</Text>
          </Card>
          <Card style={styles.gapTop} variant="filled">
            <Text style={styles.cardText}>Filled card</Text>
          </Card>
        </PreviewSection>

        <PreviewSection title="Form Inputs">
          <TextInput hint="We'll never share this" label="Email" placeholder="you@example.com" />
          <TextInput
            error="Title is required"
            label="Goal title"
            placeholder="What do you want to achieve?"
            style={styles.gapTop}
          />
          <TextInput disabled label="Disabled" placeholder="Not editable" style={styles.gapTop} />
          <TextArea
            hint="AI will use this as a draft starting point"
            label="Describe your dream"
            placeholder="I want to..."
            style={styles.gapTop}
          />
        </PreviewSection>

        <PreviewSection title="Badges">
          <View style={styles.rowWrap}>
            <Badge label="Default" />
            <Badge label="Primary" variant="primary" />
            <Badge label="Success" variant="success" />
            <Badge label="Warning" variant="warning" />
            <Badge label="Error" variant="error" />
            <Badge label="Info" variant="info" />
          </View>
        </PreviewSection>

        <PreviewSection title="Progress">
          <ProgressBar progress={0.25} />
          <ProgressBar progress={0.6} size="lg" style={styles.gapTop} />
          <View style={[styles.row, styles.gapTop]}>
            <CircularProgress progress={0.35} showLabel size="md" />
            <CircularProgress size="lg" />
          </View>
        </PreviewSection>

        <PreviewSection title="List Items">
          <Card padding="none" variant="outlined">
            <ListItem
              leftAccessory={
                <View style={[styles.avatar, { backgroundColor: theme.colors.accentLavender }]}>
                  <Ionicons color={theme.colors.primary} name="flag-outline" size={18} />
                </View>
              }
              rightAccessory={<Badge label="Draft" variant="primary" />}
              subtitle="Review and approve milestones"
              title="Launch side project"
            />
            <View style={styles.divider} />
            <ListItem
              rightAccessory={<Ionicons color={theme.colors.textMuted} name="chevron-forward" size={18} />}
              subtitle="Due tomorrow"
              title="Schedule focus block"
              onPress={() => {}}
            />
            <View style={styles.divider} />
            <ListItem disabled subtitle="Completed last week" title="Define first milestone" />
          </Card>
        </PreviewSection>

        <PreviewSection title="Task Checkbox">
          <TaskCheckbox
            checked={taskChecked}
            label="Review AI-generated roadmap draft"
            onPress={() => setTaskChecked((v) => !v)}
          />
          <TaskCheckbox checked disabled label="Approved milestone (disabled)" />
        </PreviewSection>

        <PreviewSection title="Empty State">
          <Card variant="filled">
            <EmptyState
              action={<Button label="Create a goal" size="sm" />}
              description="Start with a dream and let AI draft your first milestones."
              icon="compass-outline"
              title="No goals yet"
            />
          </Card>
        </PreviewSection>

        <PreviewSection title="Loading Skeleton">
          <LoadingSkeletonGroup />
          <View style={[styles.row, styles.gapTop]}>
            <LoadingSkeleton height={48} variant="circle" width={48} />
            <View style={styles.skeletonColumn}>
              <LoadingSkeleton height={14} variant="text" width="80%" />
              <LoadingSkeleton height={14} variant="text" width="50%" />
            </View>
          </View>
        </PreviewSection>

        <PreviewSection title="Floating Action Button">
          <View style={styles.fabRow}>
            <FloatingActionButton accessibilityLabel="Add goal" icon="add" />
            <FloatingActionButton accessibilityLabel="Loading" icon="add" loading />
          </View>
        </PreviewSection>

        <PreviewSection title="Bottom Nav">
          <Card padding="none" variant="outlined">
            <BottomNav
              activeId={navActive}
              items={[
                { id: 'home', label: 'Home', icon: 'home-outline', iconActive: 'home' },
                { id: 'goals', label: 'Goals', icon: 'flag-outline', iconActive: 'flag' },
                { id: 'calendar', label: 'Calendar', icon: 'calendar-outline', iconActive: 'calendar' },
                { id: 'habits', label: 'Habits', icon: 'leaf-outline', iconActive: 'leaf' },
              ]}
              onItemPress={setNavActive}
            />
          </Card>
        </PreviewSection>

        <View style={styles.footer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scroll: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing['4xl'],
  },
  pageTitle: {
    ...theme.typography.h1,
    color: theme.colors.textPrimary,
  },
  pageSubtitle: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
    marginBottom: theme.spacing['2xl'],
  },
  section: {
    marginBottom: theme.spacing['2xl'],
  },
  sectionContent: {
    gap: theme.spacing.md,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
    alignItems: 'center',
  },
  rowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  gapTop: {
    marginTop: theme.spacing.md,
  },
  cardText: {
    ...theme.typography.body,
    color: theme.colors.textPrimary,
  },
  swatchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
  swatch: {
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  swatchColor: {
    width: 48,
    height: 48,
    borderRadius: theme.radii.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  swatchLabel: {
    ...theme.typography.caption,
    fontSize: 9,
    textTransform: 'none',
    color: theme.colors.textMuted,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: theme.radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginHorizontal: theme.spacing.lg,
  },
  skeletonColumn: {
    flex: 1,
    gap: theme.spacing.sm,
  },
  fabRow: {
    flexDirection: 'row',
    gap: theme.spacing['2xl'],
    paddingVertical: theme.spacing.lg,
  },
  footer: {
    height: theme.spacing['3xl'],
  },
});
