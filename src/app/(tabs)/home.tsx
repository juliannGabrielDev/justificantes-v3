import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';

import { HomeFooter } from '@/components/home-footer';
import { HomeStats } from '@/components/home-stats';
import type { JustificanteItem } from '@/components/justificante-card';
import { RecentJustificantesCarousel } from '@/components/recent-justificantes-carousel';
import { StyledText } from '@/components/styled-text';
import { useHaptics } from '@/hooks/use-haptics';

const RECENT_JUSTIFICANTES: JustificanteItem[] = [
	{
		id: '1',
		status: 'approved',
		date: '07 de dic de 26',
		reason: 'Me caí y me torcí el pie, me llevaron al médico y por eso no pude asistir hoy...',
		fraction: 1,
		attachment: 'IMG',
	},
	{
		id: '2',
		status: 'pending',
		date: '04 de dic de 26',
		reason: 'Participación como representante estudiantil en el congreso académico regional.',
		fraction: 2,
		attachment: 'PDF',
	},
	{
		id: '3',
		status: 'approved',
		date: '28 de nov de 26',
		reason: 'Cierre carretero por derrumbe en el tramo hacia Autlán durante la mañana.',
		fraction: 3,
		attachment: 'IMG',
	},
];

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

				<View className="gap-3">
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

					<RecentJustificantesCarousel
						items={RECENT_JUSTIFICANTES}
						onCardPress={() => router.push('/history')}
					/>
				</View>
			</View>

			<View className="mt-8">
				<HomeFooter />
			</View>
		</ScrollView>
	);
}
