import { useCallback, useEffect, useRef, useState } from 'react';
import { type LayoutChangeEvent, View } from 'react-native';
import Animated, {
	Extrapolation,
	interpolate,
	type SharedValue,
	useAnimatedScrollHandler,
	useAnimatedStyle,
	useSharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import {
	JustificanteCard,
	type JustificanteItem,
} from '@/components/justificante-card';
import { useHaptics } from '@/hooks/use-haptics';

const AUTO_ADVANCE_MS = 5000;

type CarouselSlideProps = {
	item: JustificanteItem;
	index: number;
	pageWidth: number;
	scrollX: SharedValue<number>;
	onCardPress?: (item: JustificanteItem) => void;
};

function CarouselSlide({
	item,
	index,
	pageWidth,
	scrollX,
	onCardPress,
}: CarouselSlideProps) {
	const animatedSlideStyle = useAnimatedStyle(() => {
		if (pageWidth <= 0) {
			return { opacity: 1, transform: [{ scale: 1 }] };
		}
		const centerOffset = index * pageWidth;
		const scale = interpolate(
			scrollX.value,
			[centerOffset - pageWidth, centerOffset, centerOffset + pageWidth],
			[0.95, 1, 0.95],
			Extrapolation.CLAMP,
		);
		const opacity = interpolate(
			scrollX.value,
			[centerOffset - pageWidth, centerOffset, centerOffset + pageWidth],
			[0.65, 1, 0.65],
			Extrapolation.CLAMP,
		);

		return {
			transform: [{ scale }],
			opacity,
		};
	});

	return (
		<Animated.View
			style={[{ width: pageWidth }, animatedSlideStyle]}
			className="pt-3 pr-5 pb-4 pl-4"
		>
			<JustificanteCard
				status={item.status}
				date={item.date}
				reason={item.reason}
				fraction={item.fraction}
				attachment={item.attachment}
				onPress={onCardPress ? () => onCardPress(item) : undefined}
			/>
		</Animated.View>
	);
}

export type RecentJustificantesCarouselProps = {
	items: JustificanteItem[];
	autoPlayIntervalMs?: number;
	onCardPress?: (item: JustificanteItem) => void;
	className?: string;
};

export function RecentJustificantesCarousel({
	items,
	autoPlayIntervalMs = AUTO_ADVANCE_MS,
	onCardPress,
	className,
}: RecentJustificantesCarouselProps) {
	const haptics = useHaptics();
	const [pageWidth, setPageWidth] = useState(0);
	const [interactionTick, setInteractionTick] = useState(0);

	const scrollRef = useRef<Animated.ScrollView>(null);
	const currentIndexRef = useRef(0);
	const isUserInteractingRef = useRef(false);

	const scrollX = useSharedValue(0);
	const activeIndex = useSharedValue(0);
	const isUserDragging = useSharedValue(false);

	const visibleItems = items.slice(0, 3);
	const itemCount = visibleItems.length;

	const onIndexSnapped = useCallback(
		(nextIndex: number, fromUserGesture: boolean) => {
			currentIndexRef.current = nextIndex;
			if (fromUserGesture) {
				haptics.selection();
			}
		},
		[haptics],
	);

	const scrollHandler = useAnimatedScrollHandler({
		onBeginDrag: () => {
			isUserDragging.value = true;
		},
		onScroll: (event) => {
			scrollX.value = event.contentOffset.x;
			if (pageWidth <= 0) return;

			const nextIndex = Math.round(event.contentOffset.x / pageWidth);
			if (
				nextIndex !== activeIndex.value &&
				nextIndex >= 0 &&
				nextIndex < itemCount
			) {
				activeIndex.value = nextIndex;
				scheduleOnRN(onIndexSnapped, nextIndex, isUserDragging.value);
			}
		},
		onMomentumEnd: () => {
			isUserDragging.value = false;
		},
	});

	useEffect(() => {
		if (pageWidth <= 0 || itemCount <= 1 || autoPlayIntervalMs <= 0) {
			return;
		}

		const timer = setInterval(() => {
			if (isUserInteractingRef.current) return;

			const nextIndex = (currentIndexRef.current + 1) % itemCount;
			currentIndexRef.current = nextIndex;
			scrollRef.current?.scrollTo({
				x: nextIndex * pageWidth,
				animated: true,
			});
		}, autoPlayIntervalMs);

		return () => clearInterval(timer);
	}, [pageWidth, itemCount, autoPlayIntervalMs, interactionTick]);

	const handleLayout = (event: LayoutChangeEvent) => {
		const measuredWidth = Math.round(event.nativeEvent.layout.width);
		if (measuredWidth > 0 && measuredWidth !== pageWidth) {
			setPageWidth(measuredWidth);
		}
	};

	return (
		<View
			onLayout={handleLayout}
			className={`w-full overflow-hidden rounded-[40px] bg-surface-container-low shadow-sm ${className ?? ''}`}
		>
			{pageWidth > 0 ? (
				<Animated.ScrollView
					ref={scrollRef}
					horizontal
					pagingEnabled
					showsHorizontalScrollIndicator={false}
					decelerationRate="fast"
					onScroll={scrollHandler}
					scrollEventThrottle={16}
					onScrollBeginDrag={() => {
						isUserInteractingRef.current = true;
					}}
					onScrollEndDrag={() => {
						isUserInteractingRef.current = false;
						setInteractionTick((tick) => tick + 1);
					}}
					onMomentumScrollEnd={() => {
						isUserInteractingRef.current = false;
						setInteractionTick((tick) => tick + 1);
					}}
				>
					{visibleItems.map((item, index) => (
						<CarouselSlide
							key={item.id}
							item={item}
							index={index}
							pageWidth={pageWidth}
							scrollX={scrollX}
							onCardPress={onCardPress}
						/>
					))}
				</Animated.ScrollView>
			) : (
				<View className="pt-3 pr-5 pb-4 pl-4">
					{visibleItems[0] ? (
						<JustificanteCard
							status={visibleItems[0].status}
							date={visibleItems[0].date}
							reason={visibleItems[0].reason}
							fraction={visibleItems[0].fraction}
							attachment={visibleItems[0].attachment}
						/>
					) : null}
				</View>
			)}
		</View>
	);
}
