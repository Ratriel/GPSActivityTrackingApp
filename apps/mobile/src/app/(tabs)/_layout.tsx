import { colors } from '@/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';



export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textMuted,
                headerTitleAlign: 'center',
                sceneStyle: { backgroundColor: colors.background },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Record',
                    tabBarIcon: ({ color, size }) => <Ionicons name="radio-button-on" size={size} color={color as any} />,
                }}
            />
            <Tabs.Screen
                name="history"
                options={{
                    title: 'History',
                    tabBarIcon: ({ color, size }) => <Ionicons name="time-outline" size={size} color={color as any} />,
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Profile',
                    tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" size={size} color={color as any} />,
                }}
            />
        </Tabs>
    );
}