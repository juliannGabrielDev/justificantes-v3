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
import { useEffect } from 'react';
import '../global.css';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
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
		if (loaded || error) {
			SplashScreen.hideAsync();
		}
	}, [loaded, error]);

	if (!loaded && !error) {
		return null;
	}

	return (
		<Stack screenOptions={{ headerShown: false }}>
			<Stack.Screen name="index" />
			<Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
		</Stack>
	);
}
