import { type ReactNode } from 'react';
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

export type ButtonVariant =
	| 'primary'
	| 'secondary'
	| 'super-primary'
	| 'super-secondary';

export type ButtonProps = Omit<PressableProps, 'children'> & {
	variant?: ButtonVariant;
	text?: string;
	children?: ReactNode;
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
	ButtonVariant,
	{
		faceClassName: string;
		shadowClassName: string;
		textColor: ThemeColorKey;
		isSuper: boolean;
	}
> = {
	primary: {
		faceClassName:
			'rounded-3xl border-[3px] border-outline-primary bg-primary px-5 py-2',
		shadowClassName: 'rounded-3xl bg-shadow-primary',
		textColor: 'onPrimary',
		isSuper: false,
	},
	secondary: {
		faceClassName:
			'rounded-3xl border-[3px] border-outline-secondary bg-secondary px-5 py-2',
		shadowClassName: 'rounded-3xl bg-shadow-secondary',
		textColor: 'onSecondary',
		isSuper: false,
	},
	'super-primary': {
		faceClassName:
			'rounded-4xl border-[3px] border-outline-primary bg-primary px-6 pt-3 pb-4',
		shadowClassName: 'rounded-4xl bg-shadow-primary',
		textColor: 'onPrimary',
		isSuper: true,
	},
	'super-secondary': {
		faceClassName:
			'rounded-4xl border-[3px] border-outline-secondary bg-secondary px-6 pt-3 pb-4',
		shadowClassName: 'rounded-4xl bg-shadow-secondary',
		textColor: 'onSecondary',
		isSuper: true,
	},
};

export function Button({
	variant = 'primary',
	text,
	children,
	disabled = false,
	className,
	contentClassName,
	onPress,
	onPressIn,
	onPressOut,
	...rest
}: ButtonProps) {
	const haptics = useHaptics();
	const translateY = useSharedValue(0);
	const config = VARIANT_CONFIG[variant];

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
		if (config.isSuper) {
			haptics.medium();
		} else {
			haptics.light();
		}
		onPress?.(event);
	};

	const label = children ?? text;

	return (
		<Pressable
			accessibilityRole="button"
			accessibilityState={{ disabled: !!disabled }}
			disabled={disabled}
			onPressIn={handlePressIn}
			onPressOut={handlePressOut}
			onPress={handlePress}
			className={`relative pb-1 ${disabled ? 'opacity-50' : ''} ${className ?? ''}`}
			{...rest}
		>
			<View
				pointerEvents="none"
				className={`absolute inset-x-0 top-1 bottom-0 ${config.shadowClassName}`}
			/>
			<Animated.View
				style={animatedFaceStyle}
				className={`items-center justify-center ${config.faceClassName} ${contentClassName ?? ''}`}
			>
				{typeof label === 'string' || typeof label === 'number' ? (
					<StyledText
						variant={config.isSuper ? 'headline' : 'body'}
						size="lg"
						family={config.isSuper ? 'display' : 'sans'}
						weight={config.isSuper ? 'regular' : 'extrabold'}
						color={config.textColor}
					>
						{label}
					</StyledText>
				) : (
					label
				)}
			</Animated.View>
		</Pressable>
	);
}
