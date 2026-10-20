import { StyleSheet, View } from 'react-native';
import BouncingText from './bouncing-text';

export default function LoadingScreen() {
  return (
    <View style={styles.container}>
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
});
