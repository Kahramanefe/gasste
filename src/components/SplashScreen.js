import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Image, Animated, StatusBar } from 'react-native';

export default function SplashScreen({ onFinish }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(onFinish, 1200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.splashContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#4A9BE2" translucent />
      <Animated.View style={[styles.fullScreen, { opacity: fadeAnim }]}>
        <Image
          source={require('../../assets/splash-logo.png')}
          style={styles.splashImage}
          resizeMode="contain"
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: '#4A9BE2',
  },
  fullScreen: {
    flex: 1,
  },
  splashImage: {
    width: '100%',
    height: '100%',
  },
});