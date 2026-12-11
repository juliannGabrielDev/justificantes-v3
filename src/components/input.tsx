import {
	type ComponentRef,
	type ComponentType,
	createContext,
	forwardRef,
	type ReactNode,
	useContext,
	useEffect,
	useState,
} from 'react';
import {
	Keyboard,
	Pressable,
	type StyleProp,
	TextInput,
	type TextInputProps,
	View,
	type ViewStyle,
} from 'react-native';
import Animated, {
	FadeIn,
	FadeOut,
	LinearTransition,
} from 'react-native-reanimated';
import { useCSSVariable } from 'uniwind';

import { StyledText } from '@/components/styled-text';

export type InputVariant = 'default' | 'textarea';

interface InputContextValue {
	isFocused: boolean;
	setIsFocused: (focused: boolean) => void;
	hasError: boolean;
	variant: InputVariant;
}

const InputContext = createContext<InputContextValue | undefined>(undefined);

function useInputContext(): InputContextValue {
	const context = useContext(InputContext);
	if (!context) {
		throw new Error('Input sub-components must be inside <Input />');
	}
	return context;
}

const CONTAINER_VARIANT_CLASSES: Record<InputVariant, string> = {
	default: 'w-full items-center',
	textarea: 'h-[120px] w-full items-start',
};

export interface InputRootProps {
	children: ReactNode;
	variant?: InputVariant;
	hasError?: boolean;
	className?: string;
	style?: StyleProp<ViewStyle>;
}

/**
 * Compound form input component with sub-components for label, container,
 * field, icon, error, and disclaimer message.
 */
function InputRoot({
	children,
	variant = 'default',
	hasError = false,
	className,
	style,
}: InputRootProps) {
	const [isFocused, setIsFocused] = useState(false);

	useEffect(() => {
		const subscription = Keyboard.addListener('keyboardDidHide', () => {
			setIsFocused(false);
		});
		return () => subscription.remove();
	}, []);

	return (
		<InputContext.Provider
			value={{ isFocused, setIsFocused, hasError, variant }}
		>
			<Animated.View
				layout={LinearTransition.springify()}
				style={style}
				className={`w-full flex-col gap-1 pr-1 pb-1 ${className ?? ''}`}
			>
				{children}
			</Animated.View>
		</InputContext.Provider>
	);
}

export interface InputLabelProps {
	children: ReactNode;
	required?: boolean;
	className?: string;
}

function InputLabel({
	children,
	required = false,
	className,
}: InputLabelProps) {
	return (
		<StyledText
			variant="label"
			size="lg"
			weight="semibold"
			color="onSurface"
			className={className}
		>
			{children}
			{required ? (
				<StyledText
					variant="label"
					size="lg"
					weight="semibold"
					className="text-danger"
				>
					*
				</StyledText>
			) : null}
		</StyledText>
	);
}

export interface InputContainerProps {
	children: ReactNode;
	className?: string;
	style?: StyleProp<ViewStyle>;
}

function InputContainer({ children, className, style }: InputContainerProps) {
	const { isFocused, hasError, variant } = useInputContext();

	const bgClass = isFocused
		? 'bg-surface-field-focus'
		: 'bg-surface-container';
	const borderClass = hasError
		? 'border-danger'
		: isFocused
			? 'border-outline-focus'
			: 'border-inverse-outline';
	const shadowClass = isFocused
		? 'shadow-[4px_4px_0px_0px_var(--color-shadow-focus)]'
		: 'shadow-[4px_4px_0px_0px_var(--color-inverse-shadow)]';
	const variantClass = CONTAINER_VARIANT_CLASSES[variant];

	return (
		<View
			style={style}
			className={`flex-row gap-2 rounded-2xl border-2 p-4 ${shadowClass} ${bgClass} ${borderClass} ${variantClass} ${className ?? ''}`}
		>
			{children}
		</View>
	);
}

export type InputFieldProps = TextInputProps & {
	className?: string;
};

const InputField = forwardRef<ComponentRef<typeof TextInput>, InputFieldProps>(
	(
		{
			className,
			style,
			onFocus,
			onBlur,
			multiline,
			placeholderTextColor,
			...props
		},
		ref,
	) => {
		const { setIsFocused, variant } = useInputContext();
		const resolvedPlaceholderColor = useCSSVariable(
			'--color-on-surface-variant',
		);
		const isMultiline = multiline ?? variant === 'textarea';

		return (
			<TextInput
				ref={ref}
				multiline={isMultiline}
				textAlignVertical={isMultiline ? 'top' : undefined}
				style={style}
				className={`flex-1 p-0 font-sans-medium text-[14px] text-on-surface ${isMultiline ? 'h-full' : ''} ${className ?? ''}`}
				placeholderTextColor={
					placeholderTextColor ??
					(typeof resolvedPlaceholderColor === 'string'
						? resolvedPlaceholderColor
						: '#52525c')
				}
				onFocus={(e) => {
					setIsFocused(true);
					onFocus?.(e);
				}}
				onBlur={(e) => {
					setIsFocused(false);
					onBlur?.(e);
				}}
				{...props}
			/>
		);
	},
);

InputField.displayName = 'InputField';

export interface InputIconProps {
	icon: ComponentType<{ size?: number; color?: string }>;
	size?: number;
	color?: string;
	onPress?: () => void;
	className?: string;
}

function InputIcon({
	icon: IconComponent,
	size = 20,
	color,
	onPress,
	className,
}: InputIconProps) {
	const { isFocused } = useInputContext();
	const activeColor = useCSSVariable('--color-on-surface');
	const idleColor = useCSSVariable('--color-on-surface-variant');

	const resolvedColor =
		color ??
		(isFocused
			? typeof activeColor === 'string'
				? activeColor
				: '#27272a'
			: typeof idleColor === 'string'
				? idleColor
				: '#52525c');

	if (onPress) {
		return (
			<Pressable
				onPress={onPress}
				className={className}
				hitSlop={8}
			>
				<IconComponent
					size={size}
					color={resolvedColor}
				/>
			</Pressable>
		);
	}

	return (
		<View className={className}>
			<IconComponent
				size={size}
				color={resolvedColor}
			/>
		</View>
	);
}

export interface InputMessageProps {
	children: ReactNode;
	className?: string;
}

function InputError({ children, className }: InputMessageProps) {
	if (!children) return null;

	return (
		<StyledText
			variant="label"
			size="md"
			weight="medium"
			entering={FadeIn}
			exiting={FadeOut}
			className={`text-danger ${className ?? ''}`}
			testID="input-error"
		>
			{children}
		</StyledText>
	);
}

function InputDisclaimer({ children, className }: InputMessageProps) {
	if (!children) return null;

	return (
		<StyledText
			variant="label"
			size="md"
			color="onSurfaceVariant"
			weight="medium"
			entering={FadeIn}
			exiting={FadeOut}
			className={className}
			testID="input-disclaimer"
		>
			{children}
		</StyledText>
	);
}

export const Input = Object.assign(InputRoot, {
	Label: InputLabel,
	Container: InputContainer,
	Field: InputField,
	Icon: InputIcon,
	Error: InputError,
	Disclaimer: InputDisclaimer,
});
