import type { Tabs } from 'expo-router';
import { type ComponentProps, useEffect, useRef } from 'react';
import { type LayoutChangeEvent, Pressable, View } from 'react-native';
import {
	HomeIcon as HomeOutlineIcon,
	PlusIcon as PlusOutlineIcon,
	QueueListIcon as QueueListOutlineIcon,
} from 'react-native-heroicons/outline';
import {
	HomeIcon as HomeSolidIcon,
	PlusIcon as PlusSolidIcon,
	QueueListIcon as QueueListSolidIcon,
} from 'react-native-heroicons/solid';
import Animated, {
	useAnimatedStyle,
	useSharedValue,
	withSequence,
	withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUniwind } from 'uniwind';

import { useHaptics } from '@/hooks/use-haptics';

const TAB_ICONS = {
	home: {
		solid: HomeSolidIcon,
		outline: HomeOutlineIcon,
	},
	new: {
		solid: PlusSolidIcon,
		outline: PlusOutlineIcon,
	},
	history: {
		solid: QueueListSolidIcon,
		outline: QueueListOutlineIcon,
	},
} as const;

type TabRouteName = keyof typeof TAB_ICONS;

type TabLayout = {
	x: number;
	y: number;
	width: number;
	height: number;
};

const BUBBLE_SPRING = {
	damping: 18,
	stiffness: 240,
	mass: 0.75,
} as const;

const PRESS_SPRING = {
	damping: 16,
	stiffness: 380,
	mass: 0.5,
} as const;

type BottomAppBarProps = Parameters<
	NonNullable<ComponentProps<typeof Tabs>['tabBar']>
>[0];

type TabItemProps = {
	routeName: string;
	isFocused: boolean;
	iconColor: string;
	accessibilityLabel?: string;
	testID?: string;
	onPress: () => void;
	onLongPress: () => void;
	onMeasure: (layout: TabLayout) => void;
};

function TabItem({
	routeName,
	isFocused,
	iconColor,
	accessibilityLabel,
	testID,
	onPress,
	onLongPress,
	onMeasure,
}: TabItemProps) {
	const pressScale = useSharedValue(1);
	const iconScale = useSharedValue(isFocused ? 1 : 0.92);
	const wasFocused = useRef(isFocused);

	useEffect(() => {
		if (isFocused && !wasFocused.current) {
			iconScale.value = withSequence(
				withSpring(1.14, { damping: 12, stiffness: 420, mass: 0.4 }),
				withSpring(1, PRESS_SPRING),
			);
		} else if (!isFocused && wasFocused.current) {
			iconScale.value = withSpring(0.92, PRESS_SPRING);
		}
		wasFocused.current = isFocused;
	}, [isFocused, iconScale]);

	const animatedIconStyle = useAnimatedStyle(() => ({
		transform: [{ scale: pressScale.value * iconScale.value }],
	}));

	const iconSet = TAB_ICONS[routeName as TabRouteName] ?? TAB_ICONS.home;
	const Icon = isFocused ? iconSet.solid : iconSet.outline;

	const handleLayout = (event: LayoutChangeEvent) => {
		const { x, y, width, height } = event.nativeEvent.layout;
		onMeasure({ x, y, width, height });
	};

	return (
		<Pressable
			accessibilityRole="button"
			accessibilityState={isFocused ? { selected: true } : {}}
			accessibilityLabel={accessibilityLabel}
			testID={testID}
			onLayout={handleLayout}
			onPressIn={() => {
				pressScale.value = withSpring(0.88, PRESS_SPRING);
			}}
			onPressOut={() => {
				pressScale.value = withSpring(1, PRESS_SPRING);
			}}
			onPress={onPress}
			onLongPress={onLongPress}
			className="items-center justify-center rounded-3xl px-4 py-2"
		>
			<Animated.View style={animatedIconStyle}>
				<Icon size={28} color={iconColor} />
			</Animated.View>
		</Pressable>
	);
}

export function BottomAppBar({
	state,
	descriptors,
	emitter,
	navigateToTab,
}: BottomAppBarProps) {
	const insets = useSafeAreaInsets();
	const { theme } = useUniwind();
	const haptics = useHaptics();
	const iconColor = theme === 'dark' ? '#f4f4f5' : '#09090b';

	const layoutsRef = useRef<Record<number, TabLayout>>({});
	const hasInitializedBubble = useRef(false);

	const bubbleX = useSharedValue(0);
	const bubbleY = useSharedValue(0);
	const bubbleW = useSharedValue(0);
	const bubbleH = useSharedValue(0);
	const bubbleScale = useSharedValue(1);
	const bubbleOpacity = useSharedValue(0);

	const moveBubbleTo = (index: number, animate: boolean) => {
		const layout = layoutsRef.current[index];
		if (!layout) return;

		if (!animate || !hasInitializedBubble.current) {
			hasInitializedBubble.current = true;
			bubbleX.value = layout.x;
			bubbleY.value = layout.y;
			bubbleW.value = layout.width;
			bubbleH.value = layout.height;
			bubbleOpacity.value = 1;
			return;
		}

		bubbleX.value = withSpring(layout.x, BUBBLE_SPRING);
		bubbleY.value = withSpring(layout.y, BUBBLE_SPRING);
		bubbleW.value = withSpring(layout.width, BUBBLE_SPRING);
		bubbleH.value = withSpring(layout.height, BUBBLE_SPRING);
		bubbleScale.value = withSequence(
			withSpring(0.94, { damping: 14, stiffness: 360, mass: 0.4 }),
			withSpring(1, BUBBLE_SPRING),
		);
	};

	useEffect(() => {
		moveBubbleTo(state.index, true);
	}, [state.index]);

	const bubbleStyle = useAnimatedStyle(() => ({
		opacity: bubbleOpacity.value,
		transform: [
			{ translateX: bubbleX.value },
			{ translateY: bubbleY.value },
			{ scale: bubbleScale.value },
		],
		width: bubbleW.value,
		height: bubbleH.value,
	}));

	return (
		<View
			className="absolute inset-x-0 bottom-0 items-center justify-center px-3 pt-2"
			style={{ paddingBottom: insets.bottom + 8 }}
			pointerEvents="box-none"
		>
			<View
				pointerEvents="none"
				className="absolute inset-x-0 bottom-0 bg-surface-container"
				style={{ height: insets.bottom }}
			/>
			<View className="rounded-4xl border-2 border-outline bg-surface-bright p-2 shadow-[4px_4px_0px_0px_var(--color-shadow)]">
				<View className="relative flex-row items-center justify-center gap-2">
					<Animated.View
						pointerEvents="none"
						className="absolute top-0 left-0 rounded-3xl bg-surface-container-low"
						style={bubbleStyle}
					/>

					{state.routes.map((route, index) => {
						const isFocused = state.index === index;
						const { options } = descriptors[route.key];

						const onPress = () => {
							if (isFocused) {
								haptics.light();
							} else {
								haptics.selection();
							}

							const event = emitter.emit({
								type: 'tabPress',
								target: route.key,
								canPreventDefault: true,
							});

							if (!isFocused && !event.defaultPrevented) {
								navigateToTab(route.key);
							}
						};

						const onLongPress = () => {
							haptics.medium();
							emitter.emit({
								type: 'tabLongPress',
								target: route.key,
							});
						};

						return (
							<TabItem
								key={route.key}
								routeName={route.name}
								isFocused={isFocused}
								iconColor={iconColor}
								accessibilityLabel={
									options.tabBarAccessibilityLabel
								}
								testID={options.tabBarButtonTestID}
								onPress={onPress}
								onLongPress={onLongPress}
								onMeasure={(layout) => {
									layoutsRef.current[index] = layout;
									if (index === state.index) {
										moveBubbleTo(
											index,
											hasInitializedBubble.current,
										);
									}
								}}
							/>
						);
					})}
				</View>
			</View>
		</View>
	);
}
