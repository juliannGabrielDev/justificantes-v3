import { View } from 'react-native';
import {
	ClockIcon,
	HandThumbUpIcon,
	XCircleIcon,
} from 'react-native-heroicons/solid';

import { StatCard, type StatCardProps } from '@/components/stat-card';
import { StyledText } from '@/components/styled-text';

export type StatStatus = 'approved' | 'pending' | 'rejected';

export type HomeStatsProps = {
	approved?: number;
	pending?: number;
	rejected?: number;
	onStatPress?: (status: StatStatus) => void;
	className?: string;
};

export function HomeStats({
	approved = 6,
	pending = 10,
	rejected = 0,
	onStatPress,
	className,
}: HomeStatsProps) {
	const items: Array<{ key: StatStatus } & StatCardProps> = [
		{
			key: 'approved',
			value: approved,
			label: approved === 1 ? 'Aprobado' : 'Aprobados',
			icon: HandThumbUpIcon,
			onPress: () => onStatPress?.('approved'),
		},
		{
			key: 'pending',
			value: pending,
			label: pending === 1 ? 'Pendiente' : 'Pendientes',
			icon: ClockIcon,
			onPress: () => onStatPress?.('pending'),
		},
		{
			key: 'rejected',
			value: rejected,
			label: rejected === 1 ? 'Rechazado' : 'Rechazados',
			icon: XCircleIcon,
			onPress: () => onStatPress?.('rejected'),
		},
	];

	const rows: Array<typeof items> = [];
	for (let i = 0; i < items.length; i += 2) {
		rows.push(items.slice(i, i + 2));
	}

	return (
		<View
			className={`w-full gap-4 rounded-[40px] bg-surface-container shadow-sm px-3 pt-3 pb-4 ${className ?? ''}`}
		>
			<StyledText
				variant="title"
				size="sm"
				weight="bold"
				color="onSurface"
				align="center"
			>
				Estadísticas
			</StyledText>

			<View className="gap-3">
				{rows.map((row, rowIndex) => (
					<View
						key={rowIndex}
						className="flex-row gap-2"
					>
						{row.map(({ key, ...cardProps }) => (
							<StatCard
								key={key}
								className="flex-1"
								{...cardProps}
							/>
						))}
						{row.length === 1 ? <View className="flex-1" /> : null}
					</View>
				))}
			</View>
		</View>
	);
}
