import { Image, type ImageSource } from 'expo-image';
import { createContext, useContext, useEffect, useMemo } from 'react';
import { View } from 'react-native';
import Animated, {
	Easing,
	useAnimatedStyle,
	useSharedValue,
	withDelay,
	withSpring,
	withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

const STICKER_POOL: ImageSource[] = [
	require('../../assets/images/stickers/Award medal.webp'),
	require('../../assets/images/stickers/Certificate scroll.webp'),
	require('../../assets/images/stickers/Charter bus.webp'),
	require('../../assets/images/stickers/First-aid kit.webp'),
	require('../../assets/images/stickers/Flat tire.webp'),
	require('../../assets/images/stickers/Graduation cap.webp'),
	require('../../assets/images/stickers/Heartbeat.webp'),
	require('../../assets/images/stickers/ID badge.webp'),
	require('../../assets/images/stickers/Laptop.webp'),
	require('../../assets/images/stickers/Lectern podium.webp'),
	require('../../assets/images/stickers/Medical cross.webp'),
	require('../../assets/images/stickers/Megaphone.webp'),
	require('../../assets/images/stickers/Official folder.webp'),
	require('../../assets/images/stickers/Storm cloud.webp'),
	require('../../assets/images/stickers/Thermometer.webp'),
	require('../../assets/images/stickers/Trophy.webp'),
	require('../../assets/images/stickers/Warning triangle.webp'),
];

const STACK_COUNT = 5;
const STEP_DELAY_MS = 140;
const HOLD_AFTER_LAST_MS = 380;
const FADE_OUT_MS = 280;

const STAMP_SPRING = {
	damping: 13,
	stiffness: 320,
	mass: 0.6,
} as const;

const SplashContext = createContext(true);

export function SplashProvider({
	finished,
	children,
}: {
	finished: boolean;
	children: React.ReactNode;
}) {
	return (
		<SplashContext.Provider value={finished}>
			{children}
		</SplashContext.Provider>
	);
}

export function useSplashFinished() {
	return useContext(SplashContext);
}

interface PickedSticker {
	id: number;
	source: ImageSource;
	rotation: number;
	offsetX: number;
	offsetY: number;
	delay: number;
}

function pickRandomStickers(count: number): PickedSticker[] {
	const copy = [...STICKER_POOL];
	for (let i = copy.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[copy[i], copy[j]] = [copy[j], copy[i]];
	}

	return copy.slice(0, count).map((source, index) => {
		const sign = index % 2 === 0 ? 1 : -1;
		const isTop = index === count - 1;
		return {
			id: index,
			source,
			rotation: isTop ? 0 : sign * (4 + Math.round(Math.random() * 8)),
			offsetX: isTop ? 0 : sign * (3 + Math.round(Math.random() * 6)),
			offsetY: isTop ? 0 : (index % 3 - 1) * 4,
			delay: index * STEP_DELAY_MS,
		};
	});
}

function SplashSticker({ item, index }: { item: PickedSticker; index: number }) {
	const opacity = useSharedValue(0);
	const scale = useSharedValue(1.45);
	const rotateDelta = useSharedValue(item.rotation >= 0 ? -10 : 10);

	useEffect(() => {
		opacity.value = withDelay(
			item.delay,
			withTiming(1, { duration: 100, easing: Easing.out(Easing.quad) }),
		);
		scale.value = withDelay(item.delay, withSpring(1, STAMP_SPRING));
		rotateDelta.value = withDelay(item.delay, withSpring(0, STAMP_SPRING));
	}, [item.delay, opacity, rotateDelta, scale]);

	const animatedStyle = useAnimatedStyle(() => ({
		opacity: opacity.value,
		transform: [
			{ translateX: item.offsetX },
			{ translateY: item.offsetY },
			{ scale: scale.value },
			{ rotate: `${item.rotation + rotateDelta.value}deg` },
		],
	}));

	return (
		<Animated.View
			style={[
				animatedStyle,
				{
					position: 'absolute',
					zIndex: index + 1,
				},
			]}
		>
			<Image
				source={item.source}
				style={{ width: 200, height: 200 }}
				contentFit="contain"
			/>
		</Animated.View>
	);
}

export function AnimatedSplash({ onFinish }: { onFinish: () => void }) {
	const picked = useMemo(() => pickRandomStickers(STACK_COUNT), []);
	const overlayOpacity = useSharedValue(1);

	useEffect(() => {
		const totalDelay =
			(STACK_COUNT - 1) * STEP_DELAY_MS + HOLD_AFTER_LAST_MS;

		overlayOpacity.value = withDelay(
			totalDelay,
			withTiming(
				0,
				{ duration: FADE_OUT_MS, easing: Easing.out(Easing.quad) },
				(finished) => {
					if (finished) {
						scheduleOnRN(onFinish);
					}
				},
			),
		);
	}, [onFinish, overlayOpacity]);

	const overlayStyle = useAnimatedStyle(() => ({
		opacity: overlayOpacity.value,
	}));

	return (
		<Animated.View
			style={overlayStyle}
			className="absolute inset-0 z-50 items-center justify-center bg-primary"
		>
			<View className="size-[200px] items-center justify-center">
				{picked.map((item, index) => (
					<SplashSticker key={item.id} item={item} index={index} />
				))}
			</View>
		</Animated.View>
	);
}
