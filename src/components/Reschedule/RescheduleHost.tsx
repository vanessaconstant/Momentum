import { View } from 'react-native';

import { RescheduleModal } from './RescheduleModal';
import { UndoSnackbar } from './UndoSnackbar';

export function RescheduleHost() {
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}>
      <RescheduleModal />
      <UndoSnackbar />
    </View>
  );
}

export { RescheduleModal } from './RescheduleModal';
export { UndoSnackbar } from './UndoSnackbar';
