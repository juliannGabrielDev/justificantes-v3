import { Pressable, View } from 'react-native';
import { ArrowUturnLeftIcon, BellIcon } from 'react-native-heroicons/solid';
import Animated, {
	useAnimatedStyle,
	useSharedValue,
	withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StyledText } from '@/components/styled-text';
import { useHaptics } from '@/hooks/use-haptics';

const PRESS_SPRING = {
	damping: 16,
	stiffness: 380,
	mass: 0.5,
} as const;

export type TopAppBarProps = {
	showBackButton?: boolean;
	onBackPress?: () => void;
	onBellPress?: () => void;
	onMenuPress?: () => void;
	className?: string;
};

export function TopAppBar({
	showBackButton = false,
	onBackPress,
	onBellPress,
	onMenuPress,
	className,
}: TopAppBarProps) {
	const insets = useSafeAreaInsets();
	const haptics = useHaptics();

	const backScale = useSharedValue(1);
	const bellScale = useSharedValue(1);
	const menuScale = useSharedValue(1);

	const backAnimatedStyle = useAnimatedStyle(() => ({
		transform: [{ scale: backScale.value }],
	}));

	const bellAnimatedStyle = useAnimatedStyle(() => ({
		transform: [{ scale: bellScale.value }],
	}));

	const menuAnimatedStyle = useAnimatedStyle(() => ({
		transform: [{ scale: menuScale.value }],
	}));

	return (
		<View
			className={`px-3 pb-3 ${className ?? ''}`}
			style={{ paddingTop: insets.top + 8 }}
		>
			<View
				className={`flex-row items-center gap-2 rounded-[20px] border-2 border-outline bg-primary px-3 py-2 shadow-[4px_4px_0px_0px_var(--color-shadow)] ${showBackButton ? 'justify-between' : 'justify-end'}`}
			>
				{showBackButton ? (
					<Pressable
						accessibilityRole="button"
						accessibilityLabel="Volver"
						hitSlop={8}
						onPressIn={() => {
							backScale.value = withSpring(0.88, PRESS_SPRING);
						}}
						onPressOut={() => {
							backScale.value = withSpring(1, PRESS_SPRING);
						}}
						onPress={() => {
							haptics.light();
							onBackPress?.();
						}}
						className="items-center justify-center p-0.5"
					>
						<Animated.View style={backAnimatedStyle}>
							<ArrowUturnLeftIcon size={24} color="#024a70" />
						</Animated.View>
					</Pressable>
				) : null}

				<View className="flex-row items-center gap-2">
					<Pressable
						accessibilityRole="button"
						accessibilityLabel="Notifications"
						onPressIn={() => {
							bellScale.value = withSpring(0.88, PRESS_SPRING);
						}}
						onPressOut={() => {
							bellScale.value = withSpring(1, PRESS_SPRING);
						}}
						onPress={() => {
							haptics.light();
							onBellPress?.();
						}}
						className="items-center justify-center p-0.5"
					>
						<Animated.View style={bellAnimatedStyle}>
							<BellIcon size={28} color="#024a70" />
						</Animated.View>
					</Pressable>

					<Pressable
						accessibilityRole="button"
						accessibilityLabel="Menu"
						onPressIn={() => {
							menuScale.value = withSpring(0.92, PRESS_SPRING);
						}}
						onPressOut={() => {
							menuScale.value = withSpring(1, PRESS_SPRING);
						}}
						onPress={() => {
							haptics.light();
							onMenuPress?.();
						}}
						className="py-1"
					>
						<Animated.View
							style={menuAnimatedStyle}
							className="min-w-16 items-center justify-center rounded-3xl border-2 border-outline bg-white px-3 py-1 shadow-[2px_2px_0px_0px_var(--color-shadow)]"
						>
							<StyledText
								variant="label"
								size="lg"
								weight="bold"
								color="#000000"
							>
								Menu
							</StyledText>
						</Animated.View>
					</Pressable>
				</View>
			</View>
		</View>
	);
}
