import {
	createContext,
	type ReactNode,
	useContext,
} from 'react';
import {
	Keyboard,
	Pressable,
	type StyleProp,
	View,
	type ViewStyle,
} from 'react-native';
import Animated, {
	LinearTransition,
	useAnimatedStyle,
	useSharedValue,
	withSequence,
	withSpring,
} from 'react-native-reanimated';

import { Input } from '@/components/input';
import { StyledText } from '@/components/styled-text';
import { useHaptics } from '@/hooks/use-haptics';

const INDICATOR_SPRING = {
	damping: 16,
	stiffness: 420,
	mass: 0.45,
} as const;

interface RadioGroupContextValue<T extends string | number = string | number> {
	value?: T;
	onValueChange?: (value: T) => void;
	hasError: boolean;
	disabled: boolean;
}

const RadioGroupContext = createContext<RadioGroupContextValue | undefined>(
	undefined,
);

function useRadioGroupContext() {
	const context = useContext(RadioGroupContext);
	if (!context) {
		throw new Error('RadioGroup sub-components must be inside <RadioGroup />');
	}
	return context;
}

export interface RadioGroupRootProps<
	T extends string | number = string | number,
> {
	children: ReactNode;
	value?: T;
	onValueChange?: (value: T) => void;
	hasError?: boolean;
	disabled?: boolean;
	className?: string;
	style?: StyleProp<ViewStyle>;
}

/**
 * Compound radio group component reusing Input.Label and Input.Error.
 */
function RadioGroupRoot<T extends string | number = string | number>({
	children,
	value,
	onValueChange,
	hasError = false,
	disabled = false,
	className,
	style,
}: RadioGroupRootProps<T>) {
	return (
		<RadioGroupContext.Provider
			value={{
				value,
				onValueChange: onValueChange as
					| ((value: string | number) => void)
					| undefined,
				hasError,
				disabled,
			}}
		>
			<Animated.View
				layout={LinearTransition.springify()}
				style={style}
				className={`w-full flex-col gap-1 pr-1 pb-1 ${className ?? ''}`}
			>
				{children}
			</Animated.View>
		</RadioGroupContext.Provider>
	);
}

export interface RadioGroupContainerProps {
	children: ReactNode;
	className?: string;
	style?: StyleProp<ViewStyle>;
}

function RadioGroupContainer({
	children,
	className,
	style,
}: RadioGroupContainerProps) {
	const { hasError } = useRadioGroupContext();
	const borderClass = hasError ? 'border-danger' : 'border-inverse-outline';

	return (
		<View
			accessibilityRole="radiogroup"
			style={style}
			className={`w-full flex-col gap-3 rounded-2xl border-2 bg-surface-container p-4 shadow-[4px_4px_0px_0px_var(--color-inverse-shadow)] ${borderClass} ${className ?? ''}`}
		>
			{children}
		</View>
	);
}

export interface RadioGroupItemProps<
	T extends string | number = string | number,
> {
	value: T;
	label?: string;
	children?: ReactNode;
	disabled?: boolean;
	className?: string;
}

function RadioGroupItem<T extends string | number = string | number>({
	value,
	label,
	children,
	disabled: itemDisabled = false,
	className,
}: RadioGroupItemProps<T>) {
	const {
		value: selectedValue,
		onValueChange,
		disabled: groupDisabled,
	} = useRadioGroupContext();
	const haptics = useHaptics();
	const scale = useSharedValue(1);

	const isSelected = selectedValue === value;
	const isDisabled = groupDisabled || itemDisabled;

	const animatedIndicatorStyle = useAnimatedStyle(() => ({
		transform: [{ scale: scale.value }],
	}));

	const handlePress = () => {
		if (isDisabled) return;
		Keyboard.dismiss();
		if (!isSelected) {
			haptics.selection();
			scale.value = withSequence(
				withSpring(0.84, INDICATOR_SPRING),
				withSpring(1, INDICATOR_SPRING),
			);
			onValueChange?.(value);
		}
	};

	const content = children ?? label;

	return (
		<Pressable
			accessibilityRole="radio"
			accessibilityState={{ selected: isSelected, disabled: isDisabled }}
			disabled={isDisabled}
			onPress={handlePress}
			hitSlop={4}
			className={`w-full flex-row items-center gap-2 py-0.5 ${isDisabled ? 'opacity-50' : ''} ${className ?? ''}`}
		>
			<Animated.View
				style={animatedIndicatorStyle}
				className={`size-3.5 rounded-full border-4 ${isSelected ? 'border-on-surface' : 'border-inverse-outline'}`}
			/>
			{typeof content === 'string' || typeof content === 'number' ? (
				<StyledText
					variant="label"
					size="lg"
					weight="medium"
					color={isSelected ? 'onSurface' : 'onSurfaceVariant'}
				>
					{content}
				</StyledText>
			) : (
				content
			)}
		</Pressable>
	);
}

export const RadioGroup = Object.assign(RadioGroupRoot, {
	Label: Input.Label,
	Container: RadioGroupContainer,
	Item: RadioGroupItem,
	Error: Input.Error,
});
