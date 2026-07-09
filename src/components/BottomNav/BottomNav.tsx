import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { theme } from '@/styles/theme';

export interface BottomNavItem {
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconActive?: keyof typeof Ionicons.glyphMap;
}

export interface BottomNavProps {
  items: BottomNavItem[];
  activeId: string;
  onItemPress: (id: string) => void;
}

export function BottomNav({ items, activeId, onItemPress }: BottomNavProps) {
  const navHeight = theme.componentSizes.bottomNav.height;
  const iconSize = theme.componentSizes.bottomNav.iconSize;

  return (
    <View style={[styles.container, { height: navHeight }]}>
      {items.map((item) => {
        const isActive = item.id === activeId;
        const iconName = isActive && item.iconActive ? item.iconActive : item.icon;

        return (
          <Pressable
            key={item.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}
            onPress={() => onItemPress(item.id)}
          >
            <Ionicons
              color={isActive ? theme.colors.navActive : theme.colors.navInactive}
              name={iconName}
              size={iconSize}
            />
            <Text style={[styles.label, isActive && styles.labelActive]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingBottom: theme.spacing.xs,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.xxs,
    paddingTop: theme.spacing.sm,
  },
  itemPressed: {
    opacity: 0.7,
  },
  label: {
    ...theme.typography.caption,
    fontSize: 10,
    textTransform: 'none',
    letterSpacing: 0,
    color: theme.colors.navInactive,
  },
  labelActive: {
    color: theme.colors.navActive,
    fontWeight: theme.fontWeight.semibold,
  },
});
