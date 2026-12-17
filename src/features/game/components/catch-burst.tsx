import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { durations, easings } from '@/lib/motion';
import type { Catch } from '@/features/game/types/game';

/** Shards thrown per catch, at fixed angles so every burst reads the same shape. */
const SHARDS = 8;
const SHARD_RADIUS = 34;
const SHARD_FLIGHT = 380;

type BurstProps = {
  catch: Catch;
  y: number;
};

/**
 * The signature moment, "the crack": the shell breaks into eight paper-white shards that
 * fly out and fade, a ring of the egg's colour blooms at the point of contact, and the
 * points rise and fade. Tween-only (this app's motion dial is standard); the weight comes
 * from the stagger and the easing, not from a bounce.
 */
export function CatchBurst({ catch: hit, y }: BurstProps) {
  const flight = useSharedValue(0);
  const bloom = useSharedValue(0);
  const rise = useSharedValue(0);

  useEffect(() => {
    flight.set(withTiming(1, { duration: SHARD_FLIGHT, easing: Easing.out(Easing.quad) }));
    bloom.set(withTiming(1, { duration: durations.gentle, easing: easings.enter }));
    rise.set(
      withDelay(
        40,
        withTiming(1, { duration: durations.gentle, easing: easings.exit }),
      ),
    );
  }, [flight, bloom, rise]);

  const bloomStyle = useAnimatedStyle(() => ({
    opacity: 0.5 * (1 - bloom.get()),
    transform: [{ scale: 0.5 + bloom.get() * 1.4 }],
  }));

  const riseStyle = useAnimatedStyle(() => ({
    opacity: rise.get() > 0 ? 1 - rise.get() : 1,
    transform: [{ translateY: -rise.get() * 34 }],
  }));

  return (
    <View pointerEvents="none" className="absolute" style={{ left: hit.x, top: y }}>
      <Animated.View
        className={
          hit.golden
            ? 'absolute -left-6 -top-6 h-12 w-12 rounded-full bg-accent'
            : 'absolute -left-6 -top-6 h-12 w-12 rounded-full bg-foreground'
        }
        style={bloomStyle}
      />
      {Array.from({ length: SHARDS }).map((_, i) => (
        <Shard key={i} index={i} flight={flight} golden={hit.golden} />
      ))}
      <Animated.View className="absolute -left-8 -top-10 w-16 items-center" style={riseStyle}>
        <Text
          className={
            hit.golden
              ? 'font-rounded text-xl font-bold text-accent'
              : 'font-rounded text-xl font-bold text-foreground'
          }>
          {`+${hit.value}`}
        </Text>
      </Animated.View>
    </View>
  );
}

type ShardProps = {
  index: number;
  flight: { get: () => number };
  golden: boolean;
};

/** One triangle of shell, thrown outward on its own arc. */
function Shard({ index, flight, golden }: ShardProps) {
  const angle = (index / SHARDS) * Math.PI * 2 - Math.PI / 2;
  const dx = Math.cos(angle) * SHARD_RADIUS * 1.6;
  const dy = Math.sin(angle) * SHARD_RADIUS * 1.2;
  const spin = index % 2 === 0 ? 60 : -60;

  const style = useAnimatedStyle(() => {
    const t = flight.get();
    return {
      opacity: 1 - t,
      transform: [
        { translateX: dx * t },
        { translateY: dy * t },
        { rotate: `${spin * t}deg` },
        { scale: 1 - t * 0.4 },
      ],
    };
  });

  return (
    <Animated.View
      className={golden ? 'absolute h-2 w-2 rounded-full bg-accent' : 'absolute h-2 w-2 rounded-full bg-foreground'}
      style={style}
    />
  );
}
