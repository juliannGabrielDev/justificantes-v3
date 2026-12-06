import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';

import { HomeFooter } from '@/components/home-footer';
import { HomeStats } from '@/components/home-stats';
import { StyledText } from '@/components/styled-text';
import { useHaptics } from '@/hooks/use-haptics';

export default function HomeScreen() {
	const haptics = useHaptics();

	return (
		<ScrollView
			className="flex-1"
			contentContainerClassName="grow justify-between"
			showsVerticalScrollIndicator={false}
		>
			<View className="gap-4 px-6 py-2">
				<View className="gap-1">
					<StyledText
						variant="display"
						size="sm"
						family="display"
						color="onSurface"
					>
						HOLA, JULIAN
					</StyledText>
					<StyledText
						variant="title"
						size="sm"
						weight="bold"
						color="onSurfaceVariant"
					>
						¿Tuviste un imprevisto?
					</StyledText>
				</View>

				<HomeStats
					approved={6}
					pending={10}
					rejected={0}
					onStatPress={(status) =>
						router.push({
							pathname: '/history',
							params: { status },
						})
					}
				/>

				<View className="flex-row items-center justify-between">
					<StyledText
						variant="title"
						size="lg"
						weight="bold"
						color="onSurface"
					>
						Recientes
					</StyledText>

					<Pressable
						accessibilityRole="link"
						accessibilityLabel="Ver más justificantes recientes"
						hitSlop={8}
						onPress={() => {
							haptics.selection();
							router.push('/history');
						}}
					>
						<StyledText
							variant="title"
							size="sm"
							weight="bold"
							color="onSurface"
						>
							Ver más
						</StyledText>
					</Pressable>
				</View>
			</View>

			<View className="mt-8">
				<HomeFooter />
			</View>
		</ScrollView>
	);
}
