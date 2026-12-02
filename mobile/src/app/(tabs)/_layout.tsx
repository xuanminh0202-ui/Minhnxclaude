import { Tabs } from 'expo-router/tabs';
import { Text } from 'react-native';
import { usePalette } from '../../theme';

const icon = (emoji: string) => ({ focused }: { focused: boolean }) => (
  <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.55 }}>{emoji}</Text>
);

export default function TabsLayout() {
  const c = usePalette();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: { backgroundColor: c.card, borderTopColor: c.border },
      }}
    >
      <Tabs.Screen name="today" options={{ title: 'Hôm nay', tabBarIcon: icon('🏡') }} />
      <Tabs.Screen name="focus" options={{ title: 'Tập trung', tabBarIcon: icon('🎯') }} />
      <Tabs.Screen name="breathe" options={{ title: 'Thở', tabBarIcon: icon('🌿') }} />
      <Tabs.Screen name="settings" options={{ title: 'Cài đặt', tabBarIcon: icon('⚙️') }} />
    </Tabs>
  );
}
