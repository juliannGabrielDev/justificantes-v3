import { Image, type ImageSource } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import { Keyboard, Pressable, View } from 'react-native';
import { XMarkIcon } from 'react-native-heroicons/outline';
import Animated, {
	FadeIn,
	FadeOut,
	LinearTransition,
	useAnimatedStyle,
	useSharedValue,
	withDelay,
	withSpring,
} from 'react-native-reanimated';
import { useCSSVariable } from 'uniwind';

import { Button } from '@/components/button';
import type { JustificanteFraction } from '@/components/justificante-card';
import { StyledText } from '@/components/styled-text';
import { useHaptics } from '@/hooks/use-haptics';

const MAX_FILE_SIZE_BYTES = 3 * 1024 * 1024;

const STICKER_SPRING = {
	damping: 14,
	stiffness: 240,
	mass: 0.7,
} as const;

const FRACTION_STICKERS: Record<
	JustificanteFraction,
	[ImageSource, ImageSource, ImageSource]
> = {
	1: [
		require('../../assets/images/stickers/Thermometer.webp'),
		require('../../assets/images/stickers/Medical cross.webp'),
		require('../../assets/images/stickers/First-aid kit.webp'),
	],
	2: [
		require('../../assets/images/stickers/Megaphone.webp'),
		require('../../assets/images/stickers/Certificate scroll.webp'),
		require('../../assets/images/stickers/Trophy.webp'),
	],
	3: [
		require('../../assets/images/stickers/Storm cloud.webp'),
		require('../../assets/images/stickers/Flat tire.webp'),
		require('../../assets/images/stickers/Warning triangle.webp'),
	],
};

function StickerFan({ fraction }: { fraction: JustificanteFraction }) {
	const [leftSticker, rightSticker, centerSticker] =
		FRACTION_STICKERS[fraction];

	const spread = useSharedValue(0);
	const centerScale = useSharedValue(0.65);
	const centerY = useSharedValue(16);

	useEffect(() => {
		spread.value = 0;
		centerScale.value = 0.65;
		centerY.value = 16;

		spread.value = withDelay(40, withSpring(1, STICKER_SPRING));
		centerScale.value = withDelay(90, withSpring(1, STICKER_SPRING));
		centerY.value = withDelay(90, withSpring(0, STICKER_SPRING));
	}, [fraction, spread, centerScale, centerY]);

	const leftStyle = useAnimatedStyle(() => ({
		transform: [
			{ translateX: -34 * spread.value },
			{ translateY: 6 * spread.value },
			{ rotate: `${-14 * spread.value}deg` },
			{ scale: 0.55 + 0.29 * spread.value },
		],
		opacity: spread.value,
	}));

	const rightStyle = useAnimatedStyle(() => ({
		transform: [
			{ translateX: 34 * spread.value },
			{ translateY: 6 * spread.value },
			{ rotate: `${14 * spread.value}deg` },
			{ scale: 0.55 + 0.29 * spread.value },
		],
		opacity: spread.value,
	}));

	const centerStyle = useAnimatedStyle(() => ({
		transform: [
			{ translateY: centerY.value },
			{ scale: centerScale.value },
		],
	}));

	return (
		<Animated.View
			key={fraction}
			entering={FadeIn.duration(160)}
			exiting={FadeOut.duration(120)}
			className="h-[120px] w-[180px] items-center justify-center"
		>
			<Animated.View
				style={[leftStyle, { position: 'absolute', zIndex: 1 }]}
			>
				<Image
					source={leftSticker}
					style={{ width: 92, height: 92 }}
					contentFit="contain"
				/>
			</Animated.View>

			<Animated.View
				style={[rightStyle, { position: 'absolute', zIndex: 2 }]}
			>
				<Image
					source={rightSticker}
					style={{ width: 92, height: 92 }}
					contentFit="contain"
				/>
			</Animated.View>

			<Animated.View style={[centerStyle, { zIndex: 3 }]}>
				<Image
					source={centerSticker}
					style={{ width: 108, height: 108 }}
					contentFit="contain"
				/>
			</Animated.View>
		</Animated.View>
	);
}

export interface ImagePickerCardProps {
	fraction: JustificanteFraction;
	value?: string;
	onChange: (uri: string | undefined) => void;
	error?: string;
	className?: string;
}

export function ImagePickerCard({
	fraction,
	value,
	onChange,
	error: externalError,
	className,
}: ImagePickerCardProps) {
	const [internalError, setInternalError] = useState<string | undefined>(
		undefined,
	);
	const haptics = useHaptics();
	const onSurfaceColor = useCSSVariable('--color-on-surface');
	const iconColor =
		typeof onSurfaceColor === 'string' ? onSurfaceColor : '#27272a';

	const displayError = externalError ?? internalError;

	const handlePickImage = async () => {
		Keyboard.dismiss();
		const result = await ImagePicker.launchImageLibraryAsync({
			mediaTypes: ['images'],
			quality: 0.85,
		});

		if (result.canceled || !result.assets[0]) {
			return;
		}

		const asset = result.assets[0];
		if (asset.fileSize && asset.fileSize > MAX_FILE_SIZE_BYTES) {
			haptics.error();
			setInternalError('La imagen debe pesar menos de 3 MB');
			return;
		}

		setInternalError(undefined);
		haptics.success();
		onChange(asset.uri);
	};

	const handleRemove = () => {
		haptics.light();
		setInternalError(undefined);
		onChange(undefined);
	};

	return (
		<Animated.View
			layout={LinearTransition.springify()}
			className={`w-full flex-col gap-1 pr-1 pb-1 ${className ?? ''}`}
		>
			<View
				className={`w-full flex-col items-center gap-3 rounded-2xl border-2 bg-surface-container px-3 pt-3 pb-4 shadow-[4px_4px_0px_0px_var(--color-inverse-shadow)] ${displayError ? 'border-danger' : 'border-inverse-outline'}`}
			>
				{value ? (
					<Animated.View
						entering={FadeIn.duration(180)}
						className="w-full gap-3"
					>
						<View className="relative w-full overflow-hidden rounded-xl border border-inverse-outline">
							<Image
								source={{ uri: value }}
								style={{ width: '100%', height: 150 }}
								contentFit="cover"
							/>
							<Pressable
								accessibilityRole="button"
								accessibilityLabel="Quitar imagen"
								onPress={handleRemove}
								hitSlop={8}
								className="absolute top-2 right-2 rounded-full border-2 border-inverse-outline bg-surface-container p-1.5"
							>
								<XMarkIcon size={16} color={iconColor} />
							</Pressable>
						</View>
						<View className="items-center">
							<Button
								variant="primary"
								text="Cambiar"
								onPress={handlePickImage}
							/>
						</View>
					</Animated.View>
				) : (
					<>
						<StickerFan fraction={fraction} />

						<View className="items-center gap-1">
							<StyledText
								variant="title"
								size="md"
								weight="bold"
								color="onSurface"
								align="center"
							>
								Elige una Imagen (Opcional)
							</StyledText>
							<StyledText
								variant="body"
								size="sm"
								weight="regular"
								color="onSurfaceVariant"
								align="center"
							>
								Los archivos deben pesar menos de 3 MB
							</StyledText>
						</View>

						<Button
							variant="primary"
							text="Seleccionar"
							onPress={handlePickImage}
						/>
					</>
				)}
			</View>

			{displayError ? (
				<StyledText
					variant="label"
					size="md"
					weight="medium"
					entering={FadeIn}
					exiting={FadeOut}
					className="text-danger"
				>
					{displayError}
				</StyledText>
			) : null}
		</Animated.View>
	);
}
