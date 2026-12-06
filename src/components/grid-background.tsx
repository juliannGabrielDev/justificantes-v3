import { Canvas, Rect, Shader, Skia } from '@shopify/react-native-skia';
import { memo, useMemo } from 'react';
import {
	useColorScheme,
	useWindowDimensions,
	View,
	ViewProps,
} from 'react-native';

const source = Skia.RuntimeEffect.Make(`
  uniform float2 iResolution;
  uniform vec4 iColor;
  uniform float spacing;
  uniform float lineWidth;

  half4 main(float2 fragCoord) {
    float2 grid = mod(fragCoord, spacing);
    float lineX = step(grid.x, lineWidth);
    float lineY = step(grid.y, lineWidth);
    float line = max(lineX, lineY);

    float finalAlpha = iColor.a * line;
    return half4(iColor.rgb * finalAlpha, finalAlpha);
  }
`)!;

export const GridBackground = memo(({ style, ...props }: ViewProps) => {
	const { width, height } = useWindowDimensions();
	const colorScheme = useColorScheme();
	const isDark = colorScheme === 'dark';

	const uniforms = useMemo(() => {
		return {
			iResolution: [width, height],
			iColor: isDark ? [1, 1, 1, 0.1] : [0.898, 0.906, 0.922, 1.0],
			spacing: 40.0,
			lineWidth: 1.0,
		};
	}, [isDark, width, height]);

	return (
		<View
			className="absolute inset-0"
			style={style}
			pointerEvents="none"
			{...props}
		>
			<Canvas style={{ flex: 1 }}>
				<Rect x={0} y={0} width={width} height={height}>
					<Shader source={source} uniforms={uniforms} />
				</Rect>
			</Canvas>
		</View>
	);
});
