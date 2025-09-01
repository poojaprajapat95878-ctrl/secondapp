import { View, Text, Animated, Dimensions } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useRef } from "react";
import {
  useFonts,
  Inter_600SemiBold,
  Inter_400Regular,
} from "@expo-google-fonts/inter";

const { width, height } = Dimensions.get("window");

export default function SplashScreen() {
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.3)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  const [fontsLoaded] = useFonts({
    Inter_600SemiBold,
    Inter_400Regular,
  });

  useEffect(() => {
    if (!fontsLoaded) return;

    // Start premium animation sequence
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        delay: 200,
        useNativeDriver: true,
      }),
    ]).start();

    // Navigate to onboarding after animation
    const timer = setTimeout(() => {
      router.replace("/onboarding");
    }, 3000);

    return () => clearTimeout(timer);
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="light" />
      
      {/* Premium Gradient Background */}
      <LinearGradient
        colors={['#0F172A', '#1E293B', '#334155']}
        locations={[0, 0.6, 1]}
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {/* Animated Logo Container */}
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [
              { scale: scaleAnim },
              { translateY: slideAnim }
            ],
            alignItems: 'center',
          }}
        >
          {/* Logo Circle with Glow Effect */}
          <View
            style={{
              width: 120,
              height: 120,
              borderRadius: 60,
              backgroundColor: '#0EA5E9',
              justifyContent: 'center',
              alignItems: 'center',
              shadowColor: '#0EA5E9',
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.8,
              shadowRadius: 20,
              elevation: 20,
              marginBottom: 32,
            }}
          >
            <Text
              style={{
                fontSize: 36,
                fontFamily: 'Inter_600SemiBold',
                color: '#FFFFFF',
                textAlign: 'center',
                letterSpacing: -1,
              }}
            >
              DC
            </Text>
          </View>

          {/* App Name */}
          <Text
            style={{
              fontSize: 32,
              fontFamily: 'Inter_600SemiBold',
              color: '#FFFFFF',
              marginBottom: 8,
              letterSpacing: -0.5,
            }}
          >
            DCMitra
          </Text>

          {/* Tagline */}
          <Text
            style={{
              fontSize: 16,
              fontFamily: 'Inter_400Regular',
              color: '#94A3B8',
              textAlign: 'center',
              lineHeight: 24,
            }}
          >
            Your Digital Government Services
          </Text>
        </Animated.View>

        {/* Premium Loading Indicator */}
        <Animated.View
          style={{
            position: 'absolute',
            bottom: 80,
            opacity: fadeAnim,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <View
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: '#0EA5E9',
                marginRight: 8,
              }}
            />
            <View
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: '#64748B',
                marginRight: 8,
              }}
            />
            <View
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: '#64748B',
              }}
            />
          </View>
        </Animated.View>
      </LinearGradient>
    </View>
  );
}