import { Image } from 'expo-image';
import { View } from 'react-native';

import { StyledText } from '@/components/styled-text';

const idBadgeSticker = require('../../assets/images/stickers/ID badge.webp');

export interface PersonalInfoCardProps {
	name: string;
	studentId: string;
	career: string;
	className?: string;
}

export function PersonalInfoCard({
	name,
	studentId,
	career,
	className,
}: PersonalInfoCardProps) {
	return (
		<View
			className={`flex-row items-center justify-between overflow-hidden rounded-[28px] border-2 border-inverse-outline bg-surface-container px-4 py-2 ${className ?? ''}`}
		>
			<View className="flex-1 gap-1 pr-2">
				<StyledText
					variant="body"
					size="md"
					weight="bold"
					color="onSurface"
				>
					{name}
				</StyledText>
				<StyledText
					variant="body"
					size="md"
					weight="bold"
					color="onSurface"
				>
					{studentId}
				</StyledText>
				<StyledText
					variant="body"
					size="md"
					weight="regular"
					color="onSurface"
				>
					{career}
				</StyledText>
			</View>

			<Image
				source={idBadgeSticker}
				style={{ width: 92, height: 92 }}
				contentFit="contain"
				accessibilityLabel="Credencial estudiantil"
			/>
		</View>
	);
}
