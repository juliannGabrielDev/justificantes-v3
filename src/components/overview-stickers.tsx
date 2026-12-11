import { Image, type ImageSource } from 'expo-image';
import { useEffect, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
	Easing,
	useAnimatedStyle,
	useSharedValue,
	withDelay,
	withSequence,
	withSpring,
	withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { useSplashFinished } from '@/components/animated-splash';
import { useHaptics } from '@/hooks/use-haptics';

const FALL_SPRING = {
	damping: 13,
	stiffness: 120,
	mass: 0.85,
} as const;

const TAP_SPRING = {
	damping: 10,
	stiffness: 340,
	mass: 0.5,
} as const;

const SETTLE_SPRING = {
	damping: 14,
	stiffness: 200,
	mass: 0.7,
} as const;

interface SpreadStickerConfig {
	id: string;
	source: ImageSource;
	sizeRatio: number;
	rotation: number;
	zIndex: number;
	delay: number;
	getPosition: (dims: {
		width: number;
		height: number;
		topInset: number;
		bottomInset: number;
		size: number;
	}) => { left: number; top: number };
}

const SPREAD_STICKERS: SpreadStickerConfig[] = [
	{
		id: 'storm-cloud',
		source: require('../../assets/images/stickers/Storm cloud.webp'),
		sizeRatio: 0.35,
		rotation: 23,
		zIndex: 1,
		delay: 80,
		getPosition: ({ width, topInset }) => ({
			left: Math.round(width * 0.55),
			top: Math.max(topInset + 4, 24),
		}),
	},
	{
		id: 'charter-bus',
		source: require('../../assets/images/stickers/Charter bus.webp'),
		sizeRatio: 0.45,
		rotation: -30,
		zIndex: 2,
		delay: 160,
		getPosition: ({ height, size }) => ({
			left: -Math.round(size * 0.32),
			top: Math.round(height * 0.14),
		}),
	},
	{
		id: 'official-folder',
		source: require('../../assets/images/stickers/Official folder.webp'),
		sizeRatio: 0.45,
		rotation: 0,
		zIndex: 3,
		delay: 240,
		getPosition: ({ width, height }) => ({
			left: Math.round(width * 0.58),
			top: Math.round(height * 0.32),
		}),
	},
	{
		id: 'award-medal',
		source: require('../../assets/images/stickers/Award medal.webp'),
		sizeRatio: 0.31,
		rotation: 0,
		zIndex: 4,
		delay: 320,
		getPosition: ({ width, height }) => ({
			left: Math.round(width * 0.13),
			top: Math.round(height * 0.41),
		}),
	},
	{
		id: 'first-aid-kit',
		source: require('../../assets/images/stickers/First-aid kit.webp'),
		sizeRatio: 0.46,
		rotation: -33,
		zIndex: 5,
		delay: 400,
		getPosition: ({ height, size }) => ({
			left: -Math.round(size * 0.36),
			top: Math.round(height * 0.59),
		}),
	},
	{
		id: 'flat-tire',
		source: require('../../assets/images/stickers/Flat tire.webp'),
		sizeRatio: 0.4,
		rotation: 15,
		zIndex: 6,
		delay: 480,
		getPosition: ({ width, height, bottomInset, size }) => ({
			left: Math.round(width * 0.56),
			top: Math.min(
				Math.round(height * 0.77),
				height - size - Math.max(bottomInset, 12),
			),
		}),
	},
];

function InteractiveSpreadSticker({
	config,
	screenWidth,
	screenHeight,
	topInset,
	bottomInset,
	isActive,
	enabled,
	onActivate,
}: {
	config: SpreadStickerConfig;
	screenWidth: number;
	screenHeight: number;
	topInset: number;
	bottomInset: number;
	isActive: boolean;
	enabled: boolean;
	onActivate: (id: string) => void;
}) {
	const haptics = useHaptics();
	const size = Math.min(180, Math.round(screenWidth * config.sizeRatio));
	const { left: restLeft, top: restTop } = config.getPosition({
		width: screenWidth,
		height: screenHeight,
		topInset,
		bottomInset,
		size,
	});

	const opacity = useSharedValue(0);
	const fallY = useSharedValue(-(restTop + size + 60));
	const enterRotate = useSharedValue(config.rotation > 0 ? -16 : 16);

	const savedX = useSharedValue(0);
	const savedY = useSharedValue(0);
	const dragX = useSharedValue(0);
	const dragY = useSharedValue(0);
	const interactionScale = useSharedValue(1);
	const interactionRotate = useSharedValue(0);

	useEffect(() => {
		if (!enabled) return;

		fallY.value = -(restTop + size + 60);
		opacity.value = 0;

		opacity.value = withDelay(
			config.delay,
			withTiming(1, { duration: 160, easing: Easing.out(Easing.quad) }),
		);
		fallY.value = withDelay(config.delay, withSpring(0, FALL_SPRING));
		enterRotate.value = withDelay(
			config.delay,
			withSpring(0, FALL_SPRING),
		);
	}, [config.delay, enabled, enterRotate, fallY, opacity, restTop, size]);

	const triggerSelectionHaptic = () => haptics.selection();
	const triggerLightHaptic = () => haptics.light();

	const panGesture = Gesture.Pan()
		.onBegin(() => {
			scheduleOnRN(onActivate, config.id);
			scheduleOnRN(triggerSelectionHaptic);
			interactionScale.value = withSpring(1.12, TAP_SPRING);
		})
		.onUpdate((event) => {
			dragX.value = savedX.value + event.translationX;
			dragY.value = savedY.value + event.translationY;
			interactionRotate.value = Math.max(
				-16,
				Math.min(16, event.translationX * 0.06),
			);
		})
		.onFinalize(() => {
			const minX = -restLeft - size * 0.25;
			const maxX = screenWidth - restLeft - size * 0.75;
			const minY = -restTop - size * 0.25;
			const maxY = screenHeight - restTop - size * 0.75;

			const clampedX = Math.max(minX, Math.min(maxX, dragX.value));
			const clampedY = Math.max(minY, Math.min(maxY, dragY.value));

			savedX.value = clampedX;
			savedY.value = clampedY;
			dragX.value = withSpring(clampedX, SETTLE_SPRING);
			dragY.value = withSpring(clampedY, SETTLE_SPRING);
			interactionScale.value = withSpring(1, SETTLE_SPRING);
			interactionRotate.value = withSpring(0, SETTLE_SPRING);
		});

	const tapGesture = Gesture.Tap().onEnd(() => {
		scheduleOnRN(onActivate, config.id);
		scheduleOnRN(triggerLightHaptic);
		interactionScale.value = withSequence(
			withSpring(1.18, TAP_SPRING),
			withSpring(1, TAP_SPRING),
		);
		interactionRotate.value = withSequence(
			withSpring(-10, TAP_SPRING),
			withSpring(8, TAP_SPRING),
			withSpring(0, TAP_SPRING),
		);
	});

	const composedGesture = Gesture.Race(panGesture, tapGesture);

	const animatedStyle = useAnimatedStyle(() => ({
		opacity: opacity.value,
		transform: [
			{ translateX: dragX.value },
			{ translateY: fallY.value + dragY.value },
			{ scale: interactionScale.value },
			{
				rotate: `${config.rotation + enterRotate.value + interactionRotate.value}deg`,
			},
		],
	}));

	return (
		<GestureDetector gesture={composedGesture}>
			<Animated.View
				style={[
					animatedStyle,
					{
						position: 'absolute',
						left: restLeft,
						top: restTop,
						zIndex: isActive ? 20 : config.zIndex,
					},
				]}
			>
				<Image
					source={config.source}
					style={{ width: size, height: size }}
					contentFit="contain"
				/>
			</Animated.View>
		</GestureDetector>
	);
}

export function OverviewStickers() {
	const { width, height } = useWindowDimensions();
	const insets = useSafeAreaInsets();
	const splashFinished = useSplashFinished();
	const [activeId, setActiveId] = useState<string>('first-aid-kit');

	return (
		<View pointerEvents="box-none" className="absolute inset-0 z-20">
			{SPREAD_STICKERS.map((sticker) => (
				<InteractiveSpreadSticker
					key={sticker.id}
					config={sticker}
					screenWidth={width}
					screenHeight={height}
					topInset={insets.top}
					bottomInset={insets.bottom}
					isActive={activeId === sticker.id}
					enabled={splashFinished}
					onActivate={setActiveId}
				/>
			))}
		</View>
	);
}
