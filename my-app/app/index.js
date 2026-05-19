import * as React from 'react';
import { useState, useEffect } from 'react';



import {
  View,
  Image,
  ImageBackground,
  StyleSheet,
  StatusBar,
  Animated,
  Easing,
  ScrollView,
  Alert,
} from 'react-native';
import {
  Provider as PaperProvider,
  Button,
  Text,
  ActivityIndicator,
  Card,
  DefaultTheme,
} from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';

const customTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#00C897',
    accent: '#2196F3',
    background: '#F8F9FA',
    surface: '#FFFFFF',
    text: '#2D3748',
  },
};

export default function App() {
  const [image, setImage] = useState(null);
  const [result, setResult] = useState(''); 
  const [loading, setLoading] = useState(false); 

  const fadeAnim = useState(new Animated.Value(0))[0];
  const scaleAnim = useState(new Animated.Value(0.9))[0];

  useEffect(() => {
    (async () => {
      const cameraStatus = await ImagePicker.requestCameraPermissionsAsync();
      const mediaStatus = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (cameraStatus.status !== 'granted' || mediaStatus.status !== 'granted') {
        Alert.alert('⚠️ Quyền bị từ chối', 'Vui lòng cấp quyền camera và thư viện ảnh để sử dụng ứng dụng.');
      }
    })();
  }, []);

  const animateElements = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 400,
        easing: Easing.out(Easing.back(1.5)),
        useNativeDriver: true,
      }),
    ]).start();
  };

  const takePhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      animateElements(); // animation
      classifyImage(result.assets[0].uri);
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: 'images',
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      animateElements();
      classifyImage(result.assets[0].uri);
    }
  };

  const classifyImage = async (uri) => {
    try {
      setLoading(true);
      setResult('');

      const formData = new FormData();
      formData.append('image', { uri, name: 'waste.jpg', type: 'image/jpeg' });

      const response = await fetch('http://192.168.101.141:5000/classify', {
        method: 'POST',
        body: formData,
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const data = await response.json();
      setResult(`♻️ Loại rác: ${data.category}\n\n🧾 Hướng dẫn: ${data.instructions}`);
    } catch (err) {
      setResult('⚠️ Không thể kết nối đến server. Vui lòng thử lại sau.');
    } finally {
      setLoading(false); 
    }
  };

  return (
    <PaperProvider theme={customTheme}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ImageBackground source={require('../assets/images/bg.jpg')} style={styles.bgImage} blurRadius={2}>
        <LinearGradient colors={['rgba(0,0,0,0.4)', 'rgba(0,0,0,0.7)']} style={styles.overlay}>
          <ScrollView contentContainerStyle={styles.scrollContainer}>
            <View style={styles.header}>
              <MaterialIcons name="recycling" size={42} color="#00E676" />
              <Text style={styles.headline}>Phân Loại Rác Thông Minh</Text>
              <Text style={styles.subtitle}>Sử dụng AI để phân loại rác chính xác</Text>
            </View>

            <View style={styles.buttonGroup}>
              <Button
                mode="contained"
                onPress={takePhoto}
                style={[styles.button, { backgroundColor: '#00C853' }]}
                labelStyle={styles.buttonLabel}
                icon="camera"
              >
                Chụp Ảnh Trực Tiếp
              </Button>

              <Button
                mode="contained"
                onPress={pickImage}
                style={[styles.button, { backgroundColor: '#0288D1' }]}
                labelStyle={styles.buttonLabel}
                icon="image"
              >
                Chọn Ảnh Từ Thư Viện
              </Button>
            </View>
            
            <Animated.View style={[styles.animatedContainer, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
              {image && (
                <Card style={styles.card}>
                  <View style={styles.cardHeader}>
                    <MaterialIcons name="image" size={24} color="#00E676" />
                    <Text style={styles.cardTitle}>Ảnh Đã Chọn</Text>
                  </View>
                  <Image source={{ uri: image }} style={styles.image} resizeMode="contain" />
                </Card>
              )}

              {loading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator animating size="large" color="#00E676" />
                  <Text style={styles.loadingText}>Đang phân tích...</Text>
                </View>
              ) : (
                <View style={styles.resultContainer}>
                  <View style={styles.resultHeader}>
                    <MaterialIcons name="analytics" size={24} color="#00B0FF" />
                    <Text style={styles.resultTitle}>Kết Quả Phân Loại</Text>
                  </View>
                  <View style={styles.resultContent}>
                    <Text style={styles.resultText}>
                      {result || '📱 Hãy chụp ảnh hoặc chọn ảnh để bắt đầu phân loại!'}
                    </Text>
                  </View>
                </View>
              )}
            </Animated.View>

            <Text style={styles.signature}>Nguyễn Hàm Trung Quân — 23CNTT1</Text>
          </ScrollView>
        </LinearGradient>
      </ImageBackground>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  bgImage: { flex: 1, resizeMode: 'cover' },
  overlay: { flex: 1, padding: 20 },
  scrollContainer: { paddingBottom: 40 },
  header: { alignItems: 'center', marginTop: 60, marginBottom: 25 },
  headline: { fontSize: 26, fontWeight: '800', color: '#00E676', marginTop: 10 },
  subtitle: { fontSize: 15, color: '#E0E0E0', marginTop: 5 },
  buttonGroup: { flexDirection: 'column', gap: 10, marginBottom: 25 },
  button: { borderRadius: 25, paddingVertical: 6 },
  buttonLabel: { fontSize: 15, fontWeight: '700', color: 'white' },
  animatedContainer: { width: '100%', alignItems: 'center' },
  card: { width: '100%', borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.9)', marginBottom: 20 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  cardTitle: { marginLeft: 8, fontSize: 16, color: '#00C897', fontWeight: '600' },
  image: { width: '100%', height: 220, borderBottomLeftRadius: 18, borderBottomRightRadius: 18 },
  loadingContainer: { alignItems: 'center', padding: 25, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 18 },
  loadingText: { marginTop: 10, fontSize: 15, color: '#E0E0E0' },
  resultContainer: { width: '100%', backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 18 },
  resultHeader: { flexDirection: 'row', alignItems: 'center', padding: 15 },
  resultTitle: { marginLeft: 8, fontSize: 17, fontWeight: '700', color: '#2196F3' },
  resultContent: { padding: 18 },
  resultText: { color: '#2D3748', fontSize: 15, lineHeight: 22, textAlign: 'center' },
  signature: { textAlign: 'right', color: '#CCCCCC', marginTop: 15, fontSize: 12, opacity: 0.8, fontStyle: 'italic' },
});