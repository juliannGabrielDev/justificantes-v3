import { useState } from 'react';
import { Keyboard, Pressable, ScrollView, View } from 'react-native';
import { PencilSquareIcon } from 'react-native-heroicons/outline';

import { DatePicker } from '@/components/date-picker';
import { ImagePickerCard } from '@/components/image-picker-card';
import { Input } from '@/components/input';
import type { JustificanteFraction } from '@/components/justificante-card';
import { PersonalInfoCard } from '@/components/personal-info-card';
import { RadioGroup } from '@/components/radio-group';
import { StyledText } from '@/components/styled-text';

export default function NewScreen() {
	const [fromDate, setFromDate] = useState<Date | undefined>(undefined);
	const [toDate, setToDate] = useState<Date | undefined>(undefined);
	const [fraction, setFraction] = useState<JustificanteFraction>(1);
	const [details, setDetails] = useState('');
	const [imageUri, setImageUri] = useState<string | undefined>(undefined);

	return (
		<ScrollView
			className="flex-1"
			contentContainerClassName="px-6 pt-2 pb-28"
			keyboardDismissMode="on-drag"
			keyboardShouldPersistTaps="handled"
			showsVerticalScrollIndicator={false}
		>
			<Pressable
				onPress={Keyboard.dismiss}
				accessible={false}
				className="gap-4"
			>
				<StyledText
					variant="display"
					size="lg"
					family="display"
					color="onSurface"
					className="text-center"
				>
					Nuevo
				</StyledText>

				<PersonalInfoCard
					name="Julián Alejandro Gabriel Isidro"
					studentId="220399961"
					career="Ingeniería en Teleinformática"
				/>

				<View className="flex-row items-start gap-2">
					<DatePicker
						label="Desde"
						required
						value={fromDate}
						placeholder="09/12/26"
						maximumDate={toDate}
						onChange={setFromDate}
					/>
					<DatePicker
						label="Hasta"
						required
						value={toDate}
						placeholder="09/12/26"
						minimumDate={fromDate}
						onChange={setToDate}
					/>
				</View>

				<RadioGroup
					value={fraction}
					onValueChange={setFraction}
				>
					<RadioGroup.Label required>Fracción</RadioGroup.Label>
					<RadioGroup.Container>
						<RadioGroup.Item
							value={1}
							label="1. Por enfermedad"
						/>
						<RadioGroup.Item
							value={2}
							label="2. Comisión universitaria"
						/>
						<RadioGroup.Item
							value={3}
							label="3. Causa de fuerza mayor"
						/>
					</RadioGroup.Container>
				</RadioGroup>

				<Input variant="textarea">
					<Input.Label required>Detalles</Input.Label>
					<Input.Container>
						<Input.Icon icon={PencilSquareIcon} />
						<Input.Field
							placeholder="Motivo de la solicitud..."
							value={details}
							onChangeText={setDetails}
						/>
					</Input.Container>
				</Input>

				<ImagePickerCard
					fraction={fraction}
					value={imageUri}
					onChange={setImageUri}
				/>
			</Pressable>
		</ScrollView>
	);
}
