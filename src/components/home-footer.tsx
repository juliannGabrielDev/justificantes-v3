import { Text, View } from 'react-native';

export function HomeFooter() {
	return (
		<View className="h-49 w-full overflow-hidden bg-yellow-300 border-t-6 border-t-yellow-300">
			<View className="absolute -top-17.5 -left-61.25 w-[1600px]">
				<Text
					numberOfLines={1}
					style={{ includeFontPadding: false }}
					className="font-heading-black text-[140px] leading-35 text-yellow-950"
				>
					JUSTIFICANTES
				</Text>
				<Text
					numberOfLines={1}
					style={{ includeFontPadding: false }}
					className="-mt-[23px] font-heading-black text-[140px] leading-[140px] text-yellow-950"
				>
					JUSTIFICANTES
				</Text>
			</View>
		</View>
	);
}
