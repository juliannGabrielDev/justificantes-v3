import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';
import Animated, {
	Easing,
	FadeInDown,
	useAnimatedStyle,
	useSharedValue,
	withDelay,
	withRepeat,
	withSequence,
	withSpring,
	withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GridBackground } from '@/components/grid-background';
import { StyledText } from '@/components/styled-text';
import { TopAppBar } from '@/components/top-app-bar';
import { useHaptics } from '@/hooks/use-haptics';

const paperAirplaneSticker = require('../../assets/images/stickers/Paper airplane.webp');

const LANDING_SPRING = {
	damping: 14,
	stiffness: 110,
	mass: 0.85,
} as const;

const TAP_SPRING = {
	damping: 12,
	stiffness: 320,
	mass: 0.5,
} as const;

export default function NotificationsScreen() {
	const insets = useSafeAreaInsets();
	const { width } = useWindowDimensions();
	const haptics = useHaptics();

	const startX = -Math.round(width * 0.65);

	const planeX = useSharedValue(startX);
	const planeY = useSharedValue(150);
	const planeScale = useSharedValue(0.45);
	const planeRotate = useSharedValue(18);
	const planeOpacity = useSharedValue(0);

	const floatY = useSharedValue(0);
	const tapX = useSharedValue(0);
	const tapY = useSharedValue(0);
	const tapScale = useSharedValue(1);

	useEffect(() => {
		planeX.value = startX;
		planeY.value = 150;
		planeScale.value = 0.45;
		planeRotate.value = 18;
		planeOpacity.value = 0;

		planeOpacity.value = withTiming(1, {
			duration: 200,
			easing: Easing.out(Easing.quad),
		});

		planeX.value = withSpring(0, LANDING_SPRING);
		planeY.value = withSequence(
			withTiming(-20, {
				duration: 380,
				easing: Easing.out(Easing.cubic),
			}),
			withSpring(0, LANDING_SPRING),
		);
		planeScale.value = withSpring(1, LANDING_SPRING);
		planeRotate.value = withSequence(
			withTiming(-8, {
				duration: 360,
				easing: Easing.out(Easing.cubic),
			}),
			withSpring(0, LANDING_SPRING),
		);

		floatY.value = withDelay(
			750,
			withRepeat(
				withSequence(
					withTiming(-5, {
						duration: 1800,
						easing: Easing.inOut(Easing.sin),
					}),
					withTiming(5, {
						duration: 1800,
						easing: Easing.inOut(Easing.sin),
					}),
				),
				-1,
				true,
			),
		);
	}, [
		floatY,
		planeOpacity,
		planeRotate,
		planeScale,
		planeX,
		planeY,
		startX,
	]);

	const planeAnimatedStyle = useAnimatedStyle(() => ({
		opacity: planeOpacity.value,
		transform: [
			{ translateX: planeX.value + tapX.value },
			{ translateY: planeY.value + floatY.value + tapY.value },
			{ scale: planeScale.value * tapScale.value },
			{ rotate: `${planeRotate.value}deg` },
		],
	}));

	const handlePlaneTap = () => {
		haptics.light();
		tapX.value = withSequence(
			withSpring(14, TAP_SPRING),
			withSpring(0, LANDING_SPRING),
		);
		tapY.value = withSequence(
			withSpring(-14, TAP_SPRING),
			withSpring(0, LANDING_SPRING),
		);
		tapScale.value = withSequence(
			withSpring(1.12, TAP_SPRING),
			withSpring(1, LANDING_SPRING),
		);
	};

	return (
		<View className="flex-1 bg-surface">
			<GridBackground />
			<View
				pointerEvents="none"
				className="absolute inset-x-0 top-0 bg-surface-container"
				style={{ height: insets.top }}
			/>
			<View
				pointerEvents="none"
				className="absolute inset-x-0 bottom-0 bg-surface-container"
				style={{ height: insets.bottom }}
			/>

			<TopAppBar showBackButton onBackPress={() => router.back()} />

			<View
				className="flex-1 items-center justify-center gap-2 px-6"
				style={{ paddingBottom: insets.bottom + 24 }}
			>
				<Pressable
					accessibilityRole="imagebutton"
					accessibilityLabel="Avión de papel"
					onPress={handlePlaneTap}
				>
					<Animated.View style={planeAnimatedStyle}>
						<Image
							source={paperAirplaneSticker}
							style={{ width: 160, height: 160 }}
							contentFit="contain"
						/>
					</Animated.View>
				</Pressable>

				<Animated.View
					entering={FadeInDown.delay(320).duration(320)}
					className="items-center gap-1"
				>
					<StyledText
						variant="display"
						size="sm"
						family="display"
						color="onSurface"
						align="center"
					>
						Todo al día
					</StyledText>
					<StyledText
						variant="body"
						size="lg"
						weight="regular"
						color="onSurfaceVariant"
						align="center"
					>
						No tienes notificaciones nuevas
					</StyledText>
				</Animated.View>
			</View>
		</View>
	);
}
