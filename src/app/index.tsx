import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { OverviewStickers } from '@/components/overview-stickers';
import { StyledText } from '@/components/styled-text';

const TITLE_LINES = ['Jus', 'tifi', 'can', 'tes.'] as const;

export default function OverviewScreen() {
	const insets = useSafeAreaInsets();
	const { width } = useWindowDimensions();

	const heroFontSize = Math.min(140, Math.floor((width - 40) * 0.396));
	const heroLineHeight = Math.round(heroFontSize * 1.05);
	const heroOverlap = -Math.round(heroFontSize * 0.19);

	return (
		<View
			className="flex-1 items-center gap-4 overflow-hidden bg-primary px-5"
			style={{
				paddingTop: Math.max(insets.top + 24, 64),
				paddingBottom: Math.max(insets.bottom + 32, 64),
			}}
		>
			<StatusBar style="dark" />

			<View
				pointerEvents="none"
				className="z-10 w-full flex-1 items-start justify-center gap-4"
			>
				<StyledText
					variant="title"
					size="md"
					weight="bold"
					color="onPrimary"
				>
					Centro Universitario de la Costa Sur
				</StyledText>

				<View className="w-full items-start">
					{TITLE_LINES.map((line, index) => (
						<Text
							key={line}
							numberOfLines={1}
							adjustsFontSizeToFit
							style={{
								fontSize: heroFontSize,
								lineHeight: heroLineHeight,
								marginTop: index === 0 ? 0 : heroOverlap,
								includeFontPadding: false,
							}}
							className="w-full font-heading-black text-on-primary"
						>
							{line}
						</Text>
					))}
				</View>
			</View>

			<OverviewStickers />

			<Button
				variant="super-secondary"
				text="Empezar"
				className="z-30 min-w-[159px]"
				onPress={() => router.replace('/home')}
			/>
		</View>
	);
}
