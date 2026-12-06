import { type ComponentType, isValidElement, type ReactNode } from 'react';
import {
	type GestureResponderEvent,
	Pressable,
	type PressableProps,
	View,
} from 'react-native';
import Animated, {
	useAnimatedStyle,
	useSharedValue,
	withSpring,
} from 'react-native-reanimated';

import { StyledText, type ThemeColorKey } from '@/components/styled-text';
import { useHaptics } from '@/hooks/use-haptics';

export type StatCardVariant = 'primary' | 'secondary';

export type StatCardProps = Omit<PressableProps, 'children'> & {
	label: string;
	value?: number | string;
	icon: ComponentType<{ size?: number; color?: string }> | ReactNode;
	iconSize?: number;
	variant?: StatCardVariant;
	className?: string;
	contentClassName?: string;
};

const SHADOW_OFFSET = 4;

const PRESS_IN_SPRING = {
	damping: 22,
	stiffness: 520,
	mass: 0.4,
} as const;

const PRESS_OUT_SPRING = {
	damping: 15,
	stiffness: 380,
	mass: 0.5,
} as const;

const VARIANT_CONFIG: Record<
	StatCardVariant,
	{
		faceClassName: string;
		shadowClassName: string;
		textColor: ThemeColorKey;
		iconColor: string;
	}
> = {
	primary: {
		faceClassName: 'border-outline-primary bg-primary',
		shadowClassName: 'bg-shadow-primary',
		textColor: 'onPrimary',
		iconColor: '#024a70',
	},
	secondary: {
		faceClassName: 'border-outline-secondary bg-secondary',
		shadowClassName: 'bg-shadow-secondary',
		textColor: 'onSecondary',
		iconColor: '#733e0a',
	},
};

export function StatCard({
	label,
	value,
	icon,
	iconSize = 36,
	variant = 'primary',
	disabled = false,
	className,
	contentClassName,
	accessibilityLabel,
	onPress,
	onPressIn,
	onPressOut,
	...rest
}: StatCardProps) {
	const haptics = useHaptics();
	const translateY = useSharedValue(0);
	const config = VARIANT_CONFIG[variant];

	const displayLabel = value !== undefined ? `${value} ${label}` : label;

	const animatedFaceStyle = useAnimatedStyle(() => ({
		transform: [{ translateY: translateY.value }],
	}));

	const handlePressIn = (event: GestureResponderEvent) => {
		if (!disabled) {
			translateY.value = withSpring(SHADOW_OFFSET, PRESS_IN_SPRING);
		}
		onPressIn?.(event);
	};

	const handlePressOut = (event: GestureResponderEvent) => {
		if (!disabled) {
			translateY.value = withSpring(0, PRESS_OUT_SPRING);
		}
		onPressOut?.(event);
	};

	const handlePress = (event: GestureResponderEvent) => {
		if (disabled) return;
		haptics.light();
		onPress?.(event);
	};

	const renderIcon = () => {
		if (
			!icon ||
			isValidElement(icon) ||
			typeof icon === 'string' ||
			typeof icon === 'number' ||
			typeof icon === 'boolean'
		) {
			return icon;
		}
		const IconComponent = icon as ComponentType<{
			size?: number;
			color?: string;
		}>;
		return <IconComponent size={iconSize} color={config.iconColor} />;
	};

	return (
		<Pressable
			accessibilityRole="button"
			accessibilityLabel={accessibilityLabel ?? displayLabel}
			accessibilityState={{ disabled: !!disabled }}
			disabled={disabled}
			onPressIn={handlePressIn}
			onPressOut={handlePressOut}
			onPress={handlePress}
			className={`relative pb-[4px] ${disabled ? 'opacity-50' : ''} ${className ?? ''}`}
			{...rest}
		>
			<View
				pointerEvents="none"
				className={`absolute inset-x-0 top-[4px] bottom-0 rounded-[28px] ${config.shadowClassName}`}
			/>
			<Animated.View
				style={animatedFaceStyle}
				className={`items-center justify-center gap-2 rounded-[28px] border-2 p-5 ${config.faceClassName} ${contentClassName ?? ''}`}
			>
				{renderIcon()}
				<StyledText
					variant="title"
					size="md"
					weight="bold"
					color={config.textColor}
					align="center"
					truncate={1}
				>
					{displayLabel}
				</StyledText>
			</Animated.View>
		</Pressable>
	);
}
