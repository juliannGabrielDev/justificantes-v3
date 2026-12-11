import DateTimePicker from '@expo/ui/community/datetime-picker';
import { useState } from 'react';
import { Keyboard, Modal, Platform, Pressable, View } from 'react-native';
import { CalendarDaysIcon } from 'react-native-heroicons/outline';
import Animated, {
	FadeIn,
	FadeOut,
	useAnimatedStyle,
	useSharedValue,
	withSpring,
} from 'react-native-reanimated';
import { useCSSVariable, useUniwind } from 'uniwind';

import { Button } from '@/components/button';
import { StyledText } from '@/components/styled-text';
import { useHaptics } from '@/hooks/use-haptics';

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

function formatShortDate(date: Date): string {
	const day = String(date.getDate()).padStart(2, '0');
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const year = String(date.getFullYear()).slice(-2);
	return `${day}/${month}/${year}`;
}

export interface DatePickerProps {
	label?: string;
	required?: boolean;
	value?: Date;
	onChange: (date: Date) => void;
	placeholder?: string;
	minimumDate?: Date;
	maximumDate?: Date;
	disabled?: boolean;
	hasError?: boolean;
	error?: string;
	locale?: string;
	className?: string;
}

export function DatePicker({
	label,
	required = false,
	value,
	onChange,
	placeholder = 'DD/MM/AA',
	minimumDate,
	maximumDate,
	disabled = false,
	hasError = false,
	error,
	locale = 'es-MX',
	className,
}: DatePickerProps) {
	const [open, setOpen] = useState(false);
	const haptics = useHaptics();
	const { theme } = useUniwind();
	const pressOffset = useSharedValue(0);

	const activeColor = useCSSVariable('--color-on-surface');
	const idleColor = useCSSVariable('--color-on-surface-variant');
	const accentColor = useCSSVariable('--color-outline-focus');

	const iconColor = open
		? typeof activeColor === 'string'
			? activeColor
			: '#27272a'
		: typeof idleColor === 'string'
			? idleColor
			: '#52525c';

	const animatedFaceStyle = useAnimatedStyle(() => ({
		transform: [
			{ translateX: pressOffset.value },
			{ translateY: pressOffset.value },
		],
	}));

	const handlePressIn = () => {
		if (!disabled) {
			pressOffset.value = withSpring(SHADOW_OFFSET, PRESS_IN_SPRING);
		}
	};

	const handlePressOut = () => {
		if (!disabled) {
			pressOffset.value = withSpring(0, PRESS_OUT_SPRING);
		}
	};

	const handlePress = () => {
		if (disabled) return;
		Keyboard.dismiss();
		haptics.light();
		setOpen(true);
	};

	const bgClass = open ? 'bg-surface-field-focus' : 'bg-surface-container';
	const borderClass = hasError
		? 'border-danger'
		: open
			? 'border-outline-focus'
			: 'border-inverse-outline';
	const shadowClass = open ? 'bg-shadow-focus' : 'bg-inverse-shadow';

	const themeVariant = theme === 'dark' ? 'dark' : 'light';
	const resolvedAccent =
		typeof accentColor === 'string' ? accentColor : '#00bcff';

	return (
		<View className={`flex-col gap-1 ${className ?? ''}`}>
			{label ? (
				<StyledText
					variant="label"
					size="lg"
					weight="semibold"
					color="onSurface"
				>
					{label}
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
			) : null}

			<Pressable
				accessibilityRole="button"
				accessibilityLabel={
					label
						? `${label}: ${value ? formatShortDate(value) : placeholder}`
						: placeholder
				}
				accessibilityState={{ disabled: !!disabled, expanded: open }}
				disabled={disabled}
				onPressIn={handlePressIn}
				onPressOut={handlePressOut}
				onPress={handlePress}
				className={`relative pr-1 pb-1 ${disabled ? 'opacity-50' : ''}`}
			>
				<View
					pointerEvents="none"
					className={`absolute top-1 right-0 bottom-0 left-1 rounded-2xl ${shadowClass}`}
				/>
				<Animated.View
					style={animatedFaceStyle}
					className={`flex-row items-center gap-2 rounded-2xl border-2 p-4 ${bgClass} ${borderClass}`}
				>
					<CalendarDaysIcon
						size={20}
						color={iconColor}
					/>
					<StyledText
						variant="label"
						size="lg"
						weight="medium"
						color={value ? 'onSurface' : 'onSurfaceVariant'}
					>
						{value ? formatShortDate(value) : placeholder}
					</StyledText>
				</Animated.View>
			</Pressable>

			{error ? (
				<StyledText
					variant="label"
					size="lg"
					weight="semibold"
					entering={FadeIn}
					exiting={FadeOut}
					className="text-danger"
				>
					{error}
				</StyledText>
			) : null}

			{open && Platform.OS === 'android' ? (
				<DateTimePicker
					value={value ?? new Date()}
					mode="date"
					presentation="dialog"
					minimumDate={minimumDate}
					maximumDate={maximumDate}
					accentColor={resolvedAccent}
					themeVariant={themeVariant}
					onValueChange={(_, selectedDate) => {
						setOpen(false);
						onChange(selectedDate);
					}}
					onDismiss={() => setOpen(false)}
				/>
			) : null}

			{Platform.OS === 'ios' ? (
				<Modal
					visible={open}
					transparent
					animationType="fade"
					onRequestClose={() => setOpen(false)}
				>
					<Pressable
						onPress={() => setOpen(false)}
						className="flex-1 items-center justify-center bg-black/40 px-6"
					>
						<Pressable
							onPress={(e) => e.stopPropagation()}
							className="w-full gap-4 rounded-3xl border-2 border-outline bg-surface-container p-4 shadow-[4px_4px_0px_0px_var(--color-shadow)]"
						>
							<DateTimePicker
								value={value ?? new Date()}
								mode="date"
								display="inline"
								locale={locale}
								minimumDate={minimumDate}
								maximumDate={maximumDate}
								accentColor={resolvedAccent}
								themeVariant={themeVariant}
								onValueChange={(_, selectedDate) => {
									onChange(selectedDate);
								}}
							/>
							<Button
								variant="primary"
								text="Listo"
								onPress={() => setOpen(false)}
							/>
						</Pressable>
					</Pressable>
				</Modal>
			) : null}
		</View>
	);
}
