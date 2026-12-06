import { type ComponentRef, forwardRef, useMemo } from 'react';
import { type TextProps, type TextStyle } from 'react-native';
import Animated, { type AnimatedProps } from 'react-native-reanimated';

export type TextVariant = 'display' | 'headline' | 'title' | 'body' | 'label';
export type TextSize = 'lg' | 'md' | 'sm';
export type TextFamily = 'sans' | 'display' | 'heading';
export type FontWeightKey =
	| 'extralight'
	| 'extralightItalic'
	| 'light'
	| 'lightItalic'
	| 'regular'
	| 'italic'
	| 'regularItalic'
	| 'medium'
	| 'mediumItalic'
	| 'semibold'
	| 'semiboldItalic'
	| 'bold'
	| 'boldItalic'
	| 'extrabold'
	| 'extraboldItalic'
	| 'black'
	| 'blackItalic';

export type ThemeColorKey =
	| 'onSurface'
	| 'onSurfaceVariant'
	| 'inverseOnSurface'
	| 'onPrimary'
	| 'onSecondary';

export type StyledTextProps = AnimatedProps<TextProps> & {
	/** Typography scale: display | headline | title | body | label */
	variant?: TextVariant;
	/** Scale step, defaults to 'md' */
	size?: TextSize;
	/**
	 * Font group: 'sans' (Atkinson Hyperlegible Next), 'heading' (Alan Sans), or 'display' (Bagel Fat One).
	 * Defaults to 'sans'.
	 */
	family?: TextFamily;
	/** Font weight key, defaults to 'regular' */
	weight?: FontWeightKey;
	/** Semantic theme color key or any raw color, defaults to 'onSurface' */
	color?: ThemeColorKey | (string & {});
	align?: TextStyle['textAlign'];
	/** Uppercase text transform */
	uppercase?: boolean;
	/** Single line (true) or specific number of lines with ellipsis */
	truncate?: boolean | number;
	/** Tailwind/uniwind utilities for edge cases */
	className?: string;
};

const SIZE_CLASSES: Record<TextVariant, Record<TextSize, string>> = {
	display: {
		lg: 'text-[57px] leading-[64px]',
		md: 'text-[45px] leading-[52px]',
		sm: 'text-[36px] leading-[44px]',
	},
	headline: {
		lg: 'text-[32px] leading-[40px]',
		md: 'text-[28px] leading-[36px]',
		sm: 'text-[24px] leading-[32px]',
	},
	title: {
		lg: 'text-[22px] leading-[28px]',
		md: 'text-[16px] leading-[24px]',
		sm: 'text-[14px] leading-[20px]',
	},
	body: {
		lg: 'text-[16px] leading-[24px]',
		md: 'text-[14px] leading-[20px]',
		sm: 'text-[12px] leading-[16px]',
	},
	label: {
		lg: 'text-[14px] leading-[20px]',
		md: 'text-[12px] leading-[16px]',
		sm: 'text-[11px] leading-[16px]',
	},
};

const SANS_FONT_CLASSES: Record<FontWeightKey, string> = {
	extralight: 'font-sans-extralight',
	extralightItalic: 'font-sans-extralight-italic',
	light: 'font-sans-light',
	lightItalic: 'font-sans-light-italic',
	regular: 'font-sans',
	italic: 'font-sans-italic',
	regularItalic: 'font-sans-italic',
	medium: 'font-sans-medium',
	mediumItalic: 'font-sans-medium-italic',
	semibold: 'font-sans-semibold',
	semiboldItalic: 'font-sans-semibold-italic',
	bold: 'font-sans-bold',
	boldItalic: 'font-sans-bold-italic',
	extrabold: 'font-sans-extrabold',
	extraboldItalic: 'font-sans-extrabold-italic',
	black: 'font-sans-black',
	blackItalic: 'font-sans-black-italic',
};

const HEADING_FONT_CLASSES: Record<FontWeightKey, string> = {
	extralight: 'font-heading-light',
	extralightItalic: 'font-heading-light',
	light: 'font-heading-light',
	lightItalic: 'font-heading-light',
	regular: 'font-heading',
	italic: 'font-heading',
	regularItalic: 'font-heading',
	medium: 'font-heading-medium',
	mediumItalic: 'font-heading-medium',
	semibold: 'font-heading-semibold',
	semiboldItalic: 'font-heading-semibold',
	bold: 'font-heading-bold',
	boldItalic: 'font-heading-bold',
	extrabold: 'font-heading-extrabold',
	extraboldItalic: 'font-heading-extrabold',
	black: 'font-heading-black',
	blackItalic: 'font-heading-black',
};

function resolveFontClass(family: TextFamily, weight: FontWeightKey): string {
	if (family === 'display') return 'font-display';
	if (family === 'heading') return HEADING_FONT_CLASSES[weight];
	return SANS_FONT_CLASSES[weight];
}

const COLOR_CLASSES: Record<ThemeColorKey, string> = {
	onSurface: 'text-on-surface',
	onSurfaceVariant: 'text-on-surface-variant',
	inverseOnSurface: 'text-inverse-on-surface',
	onPrimary: 'text-on-primary',
	onSecondary: 'text-on-secondary',
};

const ALIGN_CLASSES: Record<NonNullable<TextStyle['textAlign']>, string> = {
	auto: 'text-auto',
	left: 'text-left',
	right: 'text-right',
	center: 'text-center',
	justify: 'text-justify',
	start: 'text-start',
	end: 'text-end',
};

export const StyledText = forwardRef<
	ComponentRef<typeof Animated.Text>,
	StyledTextProps
>(function StyledText(
	{
		variant = 'body',
		size = 'md',
		family = 'sans',
		weight = 'regular',
		color = 'onSurface',
		align,
		uppercase = false,
		truncate = false,
		className,
		style,
		...rest
	},
	ref,
) {
	const isThemeColor = color in COLOR_CLASSES;

	const computedClassName = useMemo(() => {
		const parts = [
			SIZE_CLASSES[variant][size],
			resolveFontClass(family, weight),
			isThemeColor ? COLOR_CLASSES[color as ThemeColorKey] : undefined,
			align ? ALIGN_CLASSES[align] : undefined,
			uppercase ? 'uppercase' : undefined,
			className,
		];
		return parts.filter(Boolean).join(' ');
	}, [variant, size, family, weight, isThemeColor, color, align, uppercase, className]);

	const numberOfLines =
		typeof truncate === 'number'
			? truncate
			: truncate
				? 1
				: rest.numberOfLines;

	const ellipsizeMode =
		truncate || rest.numberOfLines
			? (rest.ellipsizeMode ?? 'tail')
			: rest.ellipsizeMode;

	return (
		<Animated.Text
			ref={ref}
			className={computedClassName}
			numberOfLines={numberOfLines}
			ellipsizeMode={ellipsizeMode}
			style={[!isThemeColor ? { color } : undefined, style]}
			{...rest}
		/>
	);
});
