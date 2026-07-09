import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  BreakDurationSheet,
  CustomTimeCard,
  CustomTimeSheet,
  DurationPresetRow,
  FocusScreenIntro,
  FocusSessionSettings,
  FocusTimerCircle,
  FocusTimerHeader,
  StartFocusButton,
} from '@/components/Focus';
import { playFocusSessionCompleteAlarm } from '@/lib/focusAlarm';
import { isPresetDuration } from '@/lib/focusTimer';
import { useFocusTimerStore } from '@/stores/focusTimerStore';
import { useTheme } from '@/styles/createTheme';

export default function FocusTimerScreen() {
  const theme = useTheme();
  const router = useRouter();
  const alarmPlayedRef = useRef(false);

  const doNotDisturb = useFocusTimerStore((state) => state.doNotDisturb);
  const breakMinutes = useFocusTimerStore((state) => state.breakMinutes);
  const setDoNotDisturb = useFocusTimerStore((state) => state.setDoNotDisturb);
  const setBreakMinutes = useFocusTimerStore((state) => state.setBreakMinutes);

  const [durationMinutes, setDurationMinutes] = useState(25);
  const [isCustomSelected, setIsCustomSelected] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [totalSeconds, setTotalSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [customSheetOpen, setCustomSheetOpen] = useState(false);
  const [breakSheetOpen, setBreakSheetOpen] = useState(false);

  const isActive = secondsLeft !== null;
  const displaySeconds = secondsLeft ?? durationMinutes * 60;
  const progress = displaySeconds / totalSeconds;

  useEffect(() => {
    if (!running || secondsLeft === null) return;

    if (secondsLeft <= 0) {
      setRunning(false);
      if (!alarmPlayedRef.current) {
        alarmPlayedRef.current = true;
        void playFocusSessionCompleteAlarm();
      }
      return;
    }

    const timer = setTimeout(() => setSecondsLeft((value) => (value ?? 1) - 1), 1000);
    return () => clearTimeout(timer);
  }, [running, secondsLeft]);

  const start = useCallback(() => {
    const nextTotal = durationMinutes * 60;
    alarmPlayedRef.current = false;
    setTotalSeconds(nextTotal);
    setSecondsLeft(nextTotal);
    setRunning(true);
  }, [durationMinutes]);

  const pause = () => setRunning(false);

  const resume = () => {
    if (secondsLeft !== null && secondsLeft > 0) setRunning(true);
  };

  const endSession = useCallback(() => {
    setRunning(false);
    setSecondsLeft(null);
    alarmPlayedRef.current = false;
    setTotalSeconds(durationMinutes * 60);
  }, [durationMinutes]);

  const handleMenuPress = () => {
    if (!isActive) return;

    Alert.alert('Focus session', undefined, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'End session',
        style: 'destructive',
        onPress: endSession,
      },
    ]);
  };

  const handlePresetSelect = (minutes: number) => {
    setDurationMinutes(minutes);
    setIsCustomSelected(false);
    if (!isActive) setTotalSeconds(minutes * 60);
  };

  const handleCustomConfirm = (minutes: number) => {
    setDurationMinutes(minutes);
    setIsCustomSelected(!isPresetDuration(minutes));
    if (!isActive) setTotalSeconds(minutes * 60);
  };

  const renderActiveControls = () => {
    if (secondsLeft !== null && secondsLeft <= 0) {
      return <StartFocusButton label="Start another session" onPress={endSession} />;
    }

    if (running) {
      return (
        <View style={{ flexDirection: 'row', gap: theme.spacing.sm, width: '100%' }}>
          <StartFocusButton label="Pause" icon="pause" variant="secondary" style={{ flex: 1 }} onPress={pause} />
          <StartFocusButton label="End" icon="stop" variant="ghost" style={{ flex: 1 }} onPress={endSession} />
        </View>
      );
    }

    return (
      <View style={{ flexDirection: 'row', gap: theme.spacing.sm, width: '100%' }}>
        <StartFocusButton label="Resume" style={{ flex: 1 }} onPress={resume} />
        <StartFocusButton label="End" icon="stop" variant="ghost" style={{ flex: 1 }} onPress={endSession} />
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={{ flex: 1, paddingHorizontal: theme.spacing.lg }}>
        <FocusTimerHeader onBack={() => router.back()} onMenuPress={handleMenuPress} />

        {isActive ? (
          <View
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              gap: theme.spacing['2xl'],
              paddingBottom: theme.spacing['3xl'],
            }}
          >
            <FocusTimerCircle active displaySeconds={displaySeconds} progress={progress} />
            {renderActiveControls()}
          </View>
        ) : (
          <>
            <ScrollView
              contentContainerStyle={{
                flexGrow: 1,
                gap: theme.spacing.xl,
                paddingTop: theme.spacing.lg,
                paddingBottom: theme.spacing.lg,
              }}
              showsVerticalScrollIndicator={false}
            >
              <FocusScreenIntro />
              <FocusTimerCircle displaySeconds={displaySeconds} progress={progress} />
              <DurationPresetRow
                isCustomSelected={isCustomSelected}
                selectedMinutes={durationMinutes}
                onSelect={handlePresetSelect}
              />
              <CustomTimeCard
                durationMinutes={durationMinutes}
                isCustomSelected={isCustomSelected}
                onPress={() => setCustomSheetOpen(true)}
              />
              <FocusSessionSettings
                breakMinutes={breakMinutes}
                doNotDisturb={doNotDisturb}
                onAfterSessionPress={() => setBreakSheetOpen(true)}
                onDoNotDisturbChange={setDoNotDisturb}
              />
            </ScrollView>

            <View style={{ paddingBottom: theme.spacing.md }}>
              <StartFocusButton label="Start Focus" onPress={start} />
            </View>
          </>
        )}
      </View>

      <CustomTimeSheet
        initialMinutes={durationMinutes}
        visible={customSheetOpen}
        onClose={() => setCustomSheetOpen(false)}
        onConfirm={handleCustomConfirm}
      />
      <BreakDurationSheet
        selectedMinutes={breakMinutes}
        visible={breakSheetOpen}
        onClose={() => setBreakSheetOpen(false)}
        onSelect={setBreakMinutes}
      />
    </SafeAreaView>
  );
}
