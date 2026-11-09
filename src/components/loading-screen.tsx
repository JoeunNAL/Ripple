import { StyleSheet, View } from 'react-native';
import BouncingText from './bouncing-text';

export default function LoadingScreen({
  overlay = false,
}: {
  overlay?: boolean;
}) {
  return (
    <View style={[styles.container, overlay && styles.overlay]}>
      <BouncingText
        text={'...로딩중'}
        style={{ gap: 3 }}
        textStyle={{ fontSize: 16, fontWeight: '400' }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F8FBFD',

    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    flex: undefined,
    backgroundColor: 'rgba(233, 244, 255, 0.3)',
    zIndex: 10,
    elevation: 10,
  },
});
