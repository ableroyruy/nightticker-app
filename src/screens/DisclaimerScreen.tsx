import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { Disclaimer } from '@/components/common/Disclaimer';

export function DisclaimerScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <Disclaimer variant="full" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
});
