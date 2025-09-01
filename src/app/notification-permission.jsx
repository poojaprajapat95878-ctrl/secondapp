import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  Alert,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRef, useEffect } from "react";
import { Bell, Check, X } from "lucide-react-native";
import * as Notifications from 'expo-notifications';
import {
  useFonts,
  Inter_600SemiBold,
  Inter_500Medium,
  Inter_400Regular,
} from "@expo-google-fonts/inter";

export default function NotificationPermissionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  const [fontsLoaded] = useFonts({
    Inter_600SemiBold,
    Inter_500Medium,
    Inter_400Regular,
  });

  useEffect(() => {
    if (fontsLoaded) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 600,
          delay: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [fontsLoaded]);

  const handleAllowNotifications = async () => {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      
      if (status === 'granted') {
        // Configure notification handling
        Notifications.setNotificationHandler({
          handleNotification: async () => ({
            shouldShowAlert: true,
            shouldPlaySound: true,
            shouldSetBadge: false,
          }),
        });
        
        router.replace("/main");
      } else {
        Alert.alert(
          'Permission Denied',
          'You can enable notifications later in Settings to get important updates.',
          [
            { text: 'Continue Anyway', onPress: () => router.replace("/main") },
            { text: 'Try Again', onPress: handleAllowNotifications },
          ]
        );
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      router.replace("/main");
    }
  };

  const handleSkip = () => {
    router.replace("/main");
  };

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#0F172A' }}>
      <StatusBar style="light" />
      
      {/* Premium Gradient Background */}
      <LinearGradient
        colors={['#F59E0B', '#D97706', '#0F172A']}
        locations={[0, 0.4, 1]}
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          paddingHorizontal: 32,
        }}
      >
        {/* Animated Content */}
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
            alignItems: 'center',
            paddingBottom: 40,
          }}
        >
          {/* Bell Icon with Glow */}
          <View
            style={{
              width: 140,
              height: 140,
              borderRadius: 70,
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: 48,
              borderWidth: 2,
              borderColor: 'rgba(255, 255, 255, 0.3)',
              shadowColor: '#F59E0B',
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.6,
              shadowRadius: 20,
              elevation: 20,
            }}
          >
            <Bell size={56} color="#FFFFFF" />
          </View>

          {/* Title */}
          <Text
            style={{
              fontSize: 32,
              fontFamily: 'Inter_600SemiBold',
              color: '#FFFFFF',
              textAlign: 'center',
              marginBottom: 16,
              lineHeight: 40,
              letterSpacing: -0.5,
            }}
          >
            Stay Updated
          </Text>

          {/* Subtitle */}
          <Text
            style={{
              fontSize: 18,
              fontFamily: 'Inter_500Medium',
              color: '#E2E8F0',
              textAlign: 'center',
              marginBottom: 32,
              lineHeight: 28,
            }}
          >
            Never miss important updates
          </Text>

          {/* Benefits List */}
          <View style={{ width: '100%', marginBottom: 48 }}>
            {[
              'Application status updates',
              'Important government notifications',
              'Document expiry reminders',
              'Service availability alerts',
            ].map((benefit, index) => (
              <View
                key={index}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginBottom: 16,
                  paddingHorizontal: 8,
                }}
              >
                <View
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 12,
                    backgroundColor: 'rgba(34, 197, 94, 0.2)',
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginRight: 16,
                    borderWidth: 1,
                    borderColor: 'rgba(34, 197, 94, 0.4)',
                  }}
                >
                  <Check size={14} color="#22C55E" />
                </View>
                <Text
                  style={{
                    fontSize: 16,
                    fontFamily: 'Inter_400Regular',
                    color: '#F1F5F9',
                    flex: 1,
                    lineHeight: 24,
                  }}
                >
                  {benefit}
                </Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Bottom Buttons */}
        <Animated.View
          style={{
            opacity: fadeAnim,
            width: '100%',
            paddingBottom: insets.bottom + 32,
          }}
        >
          {/* Allow Button */}
          <TouchableOpacity
            onPress={handleAllowNotifications}
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.25)',
              borderRadius: 16,
              paddingVertical: 18,
              paddingHorizontal: 24,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16,
              borderWidth: 1,
              borderColor: 'rgba(255, 255, 255, 0.4)',
            }}
            activeOpacity={0.8}
          >
            <Bell size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text
              style={{
                fontSize: 18,
                fontFamily: 'Inter_600SemiBold',
                color: '#FFFFFF',
              }}
            >
              Allow Notifications
            </Text>
          </TouchableOpacity>

          {/* Skip Button */}
          <TouchableOpacity
            onPress={handleSkip}
            style={{
              paddingVertical: 16,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            activeOpacity={0.7}
          >
            <X size={16} color="#94A3B8" style={{ marginRight: 8 }} />
            <Text
              style={{
                fontSize: 16,
                fontFamily: 'Inter_500Medium',
                color: '#94A3B8',
              }}
            >
              Maybe Later
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Privacy Note */}
        <Animated.View
          style={{
            position: 'absolute',
            bottom: insets.bottom + 16,
            paddingHorizontal: 32,
            opacity: fadeAnim,
          }}
        >
          <Text
            style={{
              fontSize: 12,
              fontFamily: 'Inter_400Regular',
              color: '#64748B',
              textAlign: 'center',
              lineHeight: 18,
            }}
          >
            We respect your privacy. You can change this setting anytime in your device settings.
          </Text>
        </Animated.View>
      </LinearGradient>
    </View>
  );
}