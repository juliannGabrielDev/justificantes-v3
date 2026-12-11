import { router, Tabs } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomAppBar } from '@/components/bottom-app-bar';
import { GridBackground } from '@/components/grid-background';
import { TopAppBar } from '@/components/top-app-bar';

export default function TabsLayout() {
	const insets = useSafeAreaInsets();

	return (
		<View className="flex-1 bg-surface">
			<GridBackground />
			<View
				pointerEvents="none"
				className="absolute inset-x-0 top-0 bg-surface-container"
				style={{ height: insets.top }}
			/>
			<TopAppBar
				onBellPress={() => router.push('/notifications')}
			/>
			<Tabs
				screenOptions={{
					headerShown: false,
					sceneStyle: { backgroundColor: 'transparent' },
				}}
				tabBar={(props) => <BottomAppBar {...props} />}
			>
				<Tabs.Screen name="home" options={{ title: 'Home' }} />
				<Tabs.Screen name="new" options={{ title: 'New' }} />
				<Tabs.Screen name="history" options={{ title: 'History' }} />
			</Tabs>
		</View>
	);
}
