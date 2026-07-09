import { Ionicons } from '@expo/vector-icons';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CreateActionButton } from '@/components/Navigation/CreateActionButton';
import { CreateMenu } from '@/components/Today/CreateMenu';
import { useMissedTaskCount } from '@/hooks/queries/useMissedTasks';
import { useTheme } from '@/styles/createTheme';

const LEFT_TABS = [
  { name: 'today', icon: 'sunny-outline', iconActive: 'sunny', label: '' },
  { name: 'projects', icon: 'folder-outline', iconActive: 'folder', label: 'Projects' },
] as const;

const RIGHT_TABS = [
  { name: 'tasks', icon: 'checkmark-circle-outline', iconActive: 'checkmark-circle', label: 'Tasks' },
  { name: 'calendar', icon: 'calendar-outline', iconActive: 'calendar', label: 'Calendar' },
] as const;

export function AppTabBarWithFab({ state, navigation }: BottomTabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [createOpen, setCreateOpen] = useState(false);
  const { data: missedCount = 0 } = useMissedTaskCount();

  const renderTab = (tab: (typeof LEFT_TABS)[number] | (typeof RIGHT_TABS)[number]) => {
    const routeIndex = state.routes.findIndex((route) => route.name === tab.name);
    const isFocused = state.index === routeIndex;
    const badgeCount = tab.name === 'today' ? missedCount : 0;

    return (
      <Pressable
        key={tab.name}
        accessibilityRole="tab"
        accessibilityState={{ selected: isFocused }}
        style={{ flex: 1, alignItems: 'center', gap: 2, paddingVertical: theme.spacing.xs }}
        onPress={() => {
          const route = state.routes[routeIndex];
          if (route) navigation.navigate(route.name);
        }}
      >
        <View>
          <Ionicons
            color={isFocused ? theme.colors.navActive : theme.colors.navInactive}
            name={isFocused ? tab.iconActive : tab.icon}
            size={22}
          />
          {badgeCount > 0 ? (
            <View
              style={{
                position: 'absolute',
                top: -4,
                right: -10,
                minWidth: 16,
                height: 16,
                borderRadius: 8,
                paddingHorizontal: 4,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: theme.colors.primary,
              }}
            >
              <Text style={{ color: theme.colors.textOnPrimary, fontSize: 10, fontWeight: theme.fontWeight.semibold }}>
                {badgeCount > 9 ? '9+' : badgeCount}
              </Text>
            </View>
          ) : null}
        </View>
        <Text
          style={{
            fontSize: 10,
            fontWeight: isFocused ? theme.fontWeight.semibold : theme.fontWeight.regular,
            color: isFocused ? theme.colors.navActive : theme.colors.navInactive,
            minHeight: 12,
          }}
        >
          {tab.label}
        </Text>
      </Pressable>
    );
  };

  return (
    <>
      <CreateMenu visible={createOpen} onClose={() => setCreateOpen(false)} />
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-end',
          backgroundColor: theme.colors.surfaceElevated,
          borderTopWidth: 1,
          borderTopColor: theme.colors.border,
          paddingBottom: Math.max(insets.bottom, theme.spacing.xs),
          paddingTop: theme.spacing.sm,
        }}
      >
        <View style={{ flex: 1, flexDirection: 'row' }}>{LEFT_TABS.map(renderTab)}</View>

        <View style={{ width: 72, alignItems: 'center', marginBottom: theme.spacing.xs }}>
          <CreateActionButton onPress={() => setCreateOpen(true)} />
        </View>

        <View style={{ flex: 1, flexDirection: 'row' }}>{RIGHT_TABS.map(renderTab)}</View>
      </View>
    </>
  );
}
