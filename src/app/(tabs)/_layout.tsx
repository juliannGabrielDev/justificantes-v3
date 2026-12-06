import { Tabs } from 'expo-router';
import { View } from 'react-native';

import { BottomAppBar } from '@/components/bottom-app-bar';
import { GridBackground } from '@/components/grid-background';
import { TopAppBar } from '@/components/top-app-bar';

export default function TabsLayout() {
	return (
		<View className="flex-1 bg-surface">
			<GridBackground />
			<TopAppBar />
			<Tabs
				screenOptions={{
					headerShown: false,
					sceneStyle: { backgroundColor: 'transparent' },
				}}
				tabBar={(props) => <BottomAppBar {...props} />}
			>
				<Tabs.Screen name="index" options={{ title: 'Home' }} />
				<Tabs.Screen name="new" options={{ title: 'New' }} />
				<Tabs.Screen name="history" options={{ title: 'History' }} />
			</Tabs>
		</View>
	);
}
