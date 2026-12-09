import type { ComponentType } from 'react';
import { Pressable, View } from 'react-native';
import {
	BuildingLibraryIcon,
	DocumentTextIcon,
	ExclamationTriangleIcon,
	HeartIcon,
	PhotoIcon,
} from 'react-native-heroicons/micro';
import Animated, {
	useAnimatedStyle,
	useSharedValue,
	withSpring,
} from 'react-native-reanimated';

import { StyledText } from '@/components/styled-text';
import { useHaptics } from '@/hooks/use-haptics';

export type JustificanteFraction = 1 | 2 | 3;
export type JustificanteStatus = 'approved' | 'pending' | 'rejected';
export type AttachmentType = 'IMG' | 'PDF';

export type JustificanteItem = {
	id: string;
	status: JustificanteStatus;
	date: string;
	reason: string;
	fraction: JustificanteFraction;
	attachment?: AttachmentType;
};

export type JustificanteCardProps = Omit<JustificanteItem, 'id'> & {
	/** Slight horizontal slant in degrees (negative leans right). Defaults to -4. */
	skewDeg?: number;
	onPress?: () => void;
	className?: string;
};

const PRESS_SPRING = {
	damping: 18,
	stiffness: 420,
	mass: 0.45,
} as const;

export const FRACTION_CONFIG: Record<
	JustificanteFraction,
	{
		label: string;
		category: string;
		icon: ComponentType<{ size?: number; color?: string }>;
	}
> = {
	1: {
		label: 'Fracción 1',
		category: 'Salud',
		icon: HeartIcon,
	},
	2: {
		label: 'Fracción 2',
		category: 'Comisión universitaria',
		icon: BuildingLibraryIcon,
	},
	3: {
		label: 'Fracción 3',
		category: 'Causas de fuerza mayor',
		icon: ExclamationTriangleIcon,
	},
};

const STATUS_LABELS: Record<JustificanteStatus, string> = {
	approved: 'Aprobado',
	pending: 'Pendiente',
	rejected: 'Rechazado',
};

const ATTACHMENT_ICONS: Record<
	AttachmentType,
	ComponentType<{ size?: number; color?: string }>
> = {
	IMG: PhotoIcon,
	PDF: DocumentTextIcon,
};

export function JustificanteCard({
	status,
	date,
	reason,
	fraction,
	attachment,
	skewDeg = -4,
	onPress,
	className,
}: JustificanteCardProps) {
	const haptics = useHaptics();
	const scale = useSharedValue(1);
	const skew = useSharedValue(skewDeg);

	const fractionInfo = FRACTION_CONFIG[fraction];
	const FractionIcon = fractionInfo.icon;
	const AttachmentIcon = attachment ? ATTACHMENT_ICONS[attachment] : null;
	const statusLabel = STATUS_LABELS[status];

	const animatedStyle = useAnimatedStyle(() => ({
		transform: [{ scale: scale.value }, { skewX: `${skew.value}deg` }],
	}));

	const cardBody = (
		<Animated.View
			style={animatedStyle}
			className={`w-full gap-2.5 rounded-[28px] border-2 border-outline bg-surface-container p-3 shadow-[4px_4px_0px_0px_var(--color-shadow)] ${className ?? ''}`}
		>
			<View className="flex-row items-center justify-between rounded-2xl bg-surface-container-low px-3 py-2">
				<StyledText
					variant="title"
					size="md"
					weight="bold"
					color="onSurface"
				>
					{statusLabel}
				</StyledText>
				<StyledText
					variant="label"
					size="sm"
					weight="bold"
					color="onSurface"
				>
					{date}
				</StyledText>
			</View>

			<View className="gap-2.5 rounded-2xl border-2 border-dashed border-outline-variant p-3">
				<View className="h-[40px] justify-center">
					<StyledText
						variant="body"
						size="md"
						weight="medium"
						color="onSurfaceVariant"
						truncate={2}
					>
						{reason}
					</StyledText>
				</View>

				<View className="flex-row items-center gap-2">
					<View
						accessibilityLabel={`${fractionInfo.label}: ${fractionInfo.category}`}
						className="flex-row items-center justify-center gap-1 rounded-lg border border-outline-primary bg-primary px-2 py-1 shadow-[2px_2px_0px_0px_var(--color-shadow-primary)]"
					>
						<FractionIcon
							size={16}
							color="#024a70"
						/>
						<StyledText
							variant="label"
							size="sm"
							weight="medium"
							color="onPrimary"
						>
							{fractionInfo.label}
						</StyledText>
					</View>

					{attachment && AttachmentIcon ? (
						<View className="flex-row items-center justify-center gap-1 rounded-lg border border-outline-secondary bg-secondary px-2 py-1 shadow-[2px_2px_0px_0px_var(--color-shadow-secondary)]">
							<AttachmentIcon
								size={16}
								color="#35530E"
							/>
							<StyledText
								variant="label"
								size="sm"
								weight="medium"
								color="onSecondary"
							>
								{attachment}
							</StyledText>
						</View>
					) : null}
				</View>
			</View>
		</Animated.View>
	);

	if (!onPress) {
		return cardBody;
	}

	return (
		<Pressable
			accessibilityRole="button"
			accessibilityLabel={`${statusLabel}, ${date}, ${fractionInfo.label}`}
			onPressIn={() => {
				scale.value = withSpring(0.98, PRESS_SPRING);
				skew.value = withSpring(skewDeg * 0.5, PRESS_SPRING);
			}}
			onPressOut={() => {
				scale.value = withSpring(1, PRESS_SPRING);
				skew.value = withSpring(skewDeg, PRESS_SPRING);
			}}
			onPress={() => {
				haptics.light();
				onPress();
			}}
		>
			{cardBody}
		</Pressable>
	);
}
