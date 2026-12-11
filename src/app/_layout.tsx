import {
	AlanSans_300Light,
	AlanSans_400Regular,
	AlanSans_500Medium,
	AlanSans_600SemiBold,
	AlanSans_700Bold,
	AlanSans_800ExtraBold,
	AlanSans_900Black,
} from '@expo-google-fonts/alan-sans';
import {
	AtkinsonHyperlegibleNext_200ExtraLight,
	AtkinsonHyperlegibleNext_200ExtraLight_Italic,
	AtkinsonHyperlegibleNext_300Light,
	AtkinsonHyperlegibleNext_300Light_Italic,
	AtkinsonHyperlegibleNext_400Regular,
	AtkinsonHyperlegibleNext_400Regular_Italic,
	AtkinsonHyperlegibleNext_500Medium,
	AtkinsonHyperlegibleNext_500Medium_Italic,
	AtkinsonHyperlegibleNext_600SemiBold,
	AtkinsonHyperlegibleNext_600SemiBold_Italic,
	AtkinsonHyperlegibleNext_700Bold,
	AtkinsonHyperlegibleNext_700Bold_Italic,
	AtkinsonHyperlegibleNext_800ExtraBold,
	AtkinsonHyperlegibleNext_800ExtraBold_Italic,
} from '@expo-google-fonts/atkinson-hyperlegible-next';
import { BagelFatOne_400Regular } from '@expo-google-fonts/bagel-fat-one';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useUniwind } from 'uniwind';
import { AnimatedSplash, SplashProvider } from '@/components/animated-splash';
import '../global.css';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
	const { theme } = useUniwind();
	const [splashDone, setSplashDone] = useState(false);
	const surfaceColor = theme === 'dark' ? '#18181b' : '#f4f4f5';
	const [loaded, error] = useFonts({
		AlanSans_300Light,
		AlanSans_400Regular,
		AlanSans_500Medium,
		AlanSans_600SemiBold,
		AlanSans_700Bold,
		AlanSans_800ExtraBold,
		AlanSans_900Black,
		AtkinsonHyperlegibleNext_200ExtraLight,
		AtkinsonHyperlegibleNext_200ExtraLight_Italic,
		AtkinsonHyperlegibleNext_300Light,
		AtkinsonHyperlegibleNext_300Light_Italic,
		AtkinsonHyperlegibleNext_400Regular,
		AtkinsonHyperlegibleNext_400Regular_Italic,
		AtkinsonHyperlegibleNext_500Medium,
		AtkinsonHyperlegibleNext_500Medium_Italic,
		AtkinsonHyperlegibleNext_600SemiBold,
		AtkinsonHyperlegibleNext_600SemiBold_Italic,
		AtkinsonHyperlegibleNext_700Bold,
		AtkinsonHyperlegibleNext_700Bold_Italic,
		AtkinsonHyperlegibleNext_800ExtraBold,
		AtkinsonHyperlegibleNext_800ExtraBold_Italic,
		BagelFatOne_400Regular,
	});

	useEffect(() => {
		SystemUI.setBackgroundColorAsync(surfaceColor);
	}, [surfaceColor]);

	useEffect(() => {
		if (loaded || error) {
			SplashScreen.hideAsync();
		}
	}, [loaded, error]);

	if (!loaded && !error) {
		return null;
	}

	return (
		<GestureHandlerRootView
			style={{ flex: 1, backgroundColor: surfaceColor }}
		>
			<StatusBar
				style={
					!splashDone
						? 'dark'
						: theme === 'dark'
							? 'light'
							: 'dark'
				}
			/>
			<SplashProvider finished={splashDone}>
				<Stack
					screenOptions={{
						headerShown: false,
						contentStyle: { backgroundColor: surfaceColor },
					}}
				>
					<Stack.Screen
						name="index"
						options={{ contentStyle: { backgroundColor: '#74d4ff' } }}
					/>
					<Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
					<Stack.Screen name="notifications" />
				</Stack>
			</SplashProvider>
			{!splashDone ? (
				<AnimatedSplash onFinish={() => setSplashDone(true)} />
			) : null}
		</GestureHandlerRootView>
	);
}
