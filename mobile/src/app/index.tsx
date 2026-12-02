import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useApp } from '../store/AppStore';
import { usePalette } from '../theme';

/** Điểm vào: chờ đọc dữ liệu rồi chuyển tới onboarding hoặc màn hình chính. */
export default function Entry() {
  const { ready, state } = useApp();
  const c = usePalette();
  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: c.bg }}>
        <ActivityIndicator color={c.primary} />
      </View>
    );
  }
  return <Redirect href={state.onboarded ? '/today' : '/onboarding'} />;
}
