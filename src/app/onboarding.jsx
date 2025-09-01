import {
  View,
  Text,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  Animated,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useState, useRef, useEffect } from "react";
import {
  FileText,
  CreditCard,
  Bell,
  ArrowRight,
  ChevronRight,
} from "lucide-react-native";
import {
  useFonts,
  Inter_600SemiBold,
  Inter_500Medium,
  Inter_400Regular,
} from "@expo-google-fonts/inter";

const { width } = Dimensions.get("window");

const onboardingData = [
  {
    icon: FileText,
    title: "Government Services\nAt Your Fingertips",
    description: "Access all your government documents, services, and applications in one secure place",
    gradient: ['#0EA5E9', '#0284C7'],
  },
  {
    icon: CreditCard,
    title: "Quick & Secure\nApplications",
    description: "Apply for passports, driving licenses, and other services with just a few taps",
    gradient: ['#10B981', '#059669'],
  },
  {
    icon: Bell,
    title: "Real-time Updates\n& Notifications",
    description: "Get instant notifications about your application status and important updates",
    gradient: ['#8B5CF6', '#7C3AED'],
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollViewRef = useRef(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const [fontsLoaded] = useFonts({
    Inter_600SemiBold,
    Inter_500Medium,
    Inter_400Regular,
  });

  useEffect(() => {
    if (fontsLoaded) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }).start();
    }
  }, [fontsLoaded]);

  const handleScroll = (event) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    const index = Math.round(scrollPosition / width);
    setCurrentIndex(index);
  };

  const handleNext = () => {
    if (currentIndex < onboardingData.length - 1) {
      const nextIndex = currentIndex + 1;
      scrollViewRef.current?.scrollTo({
        x: nextIndex * width,
        animated: true,
      });
      setCurrentIndex(nextIndex);
    } else {
      router.replace("/notification-permission");
    }
  };

  const handleSkip = () => {
    router.replace("/notification-permission");
  };

  if (!fontsLoaded) {
    return null;
  }

  const currentSlide = onboardingData[currentIndex];

  return (
    <View style={{ flex: 1, backgroundColor: '#0F172A' }}>
      <StatusBar style="light" />
      
      {/* Dynamic Gradient Background */}
      <LinearGradient
        colors={[...currentSlide.gradient, '#0F172A']}
        locations={[0, 0.3, 1]}
        style={{
          flex: 1,
        }}
      >
        {/* Skip Button */}
        <Animated.View
          style={{
            opacity: fadeAnim,
            paddingTop: insets.top + 16,
            paddingHorizontal: 24,
            alignItems: 'flex-end',
          }}
        >
          <TouchableOpacity
            onPress={handleSkip}
            style={{
              paddingVertical: 8,
              paddingHorizontal: 16,
            }}
            activeOpacity={0.7}
          >
            <Text
              style={{
                fontSize: 16,
                fontFamily: 'Inter_500Medium',
                color: '#E2E8F0',
              }}
            >
              Skip
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Slides Container */}
        <Animated.View
          style={{
            flex: 1,
            opacity: fadeAnim,
          }}
        >
          <ScrollView
            ref={scrollViewRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            bounces={false}
          >
            {onboardingData.map((slide, index) => {
              const IconComponent = slide.icon;
              return (
                <View
                  key={index}
                  style={{
                    width,
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingHorizontal: 32,
                  }}
                >
                  {/* Icon Container */}
                  <View
                    style={{
                      width: 120,
                      height: 120,
                      borderRadius: 60,
                      backgroundColor: 'rgba(255, 255, 255, 0.2)',
                      justifyContent: 'center',
                      alignItems: 'center',
                      marginBottom: 48,
                      borderWidth: 1,
                      borderColor: 'rgba(255, 255, 255, 0.3)',
                    }}
                  >
                    <IconComponent size={48} color="#FFFFFF" />
                  </View>

                  {/* Title */}
                  <Text
                    style={{
                      fontSize: 28,
                      fontFamily: 'Inter_600SemiBold',
                      color: '#FFFFFF',
                      textAlign: 'center',
                      marginBottom: 24,
                      lineHeight: 36,
                      letterSpacing: -0.5,
                    }}
                  >
                    {slide.title}
                  </Text>

                  {/* Description */}
                  <Text
                    style={{
                      fontSize: 16,
                      fontFamily: 'Inter_400Regular',
                      color: '#E2E8F0',
                      textAlign: 'center',
                      lineHeight: 26,
                      paddingHorizontal: 16,
                    }}
                  >
                    {slide.description}
                  </Text>
                </View>
              );
            })}
          </ScrollView>
        </Animated.View>

        {/* Bottom Section */}
        <Animated.View
          style={{
            paddingHorizontal: 32,
            paddingBottom: insets.bottom + 32,
            opacity: fadeAnim,
          }}
        >
          {/* Page Indicators */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: 40,
            }}
          >
            {onboardingData.map((_, index) => (
              <View
                key={index}
                style={{
                  width: index === currentIndex ? 24 : 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: index === currentIndex ? '#FFFFFF' : 'rgba(255, 255, 255, 0.4)',
                  marginHorizontal: 4,
                }}
              />
            ))}
          </View>

          {/* Next Button */}
          <TouchableOpacity
            onPress={handleNext}
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              borderRadius: 16,
              paddingVertical: 18,
              paddingHorizontal: 24,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: 'rgba(255, 255, 255, 0.3)',
            }}
            activeOpacity={0.8}
          >
            <Text
              style={{
                fontSize: 18,
                fontFamily: 'Inter_600SemiBold',
                color: '#FFFFFF',
                marginRight: 8,
              }}
            >
              {currentIndex === onboardingData.length - 1 ? 'Get Started' : 'Next'}
            </Text>
            {currentIndex === onboardingData.length - 1 ? (
              <ArrowRight size={20} color="#FFFFFF" />
            ) : (
              <ChevronRight size={20} color="#FFFFFF" />
            )}
          </TouchableOpacity>
        </Animated.View>
      </LinearGradient>
    </View>
  );
}