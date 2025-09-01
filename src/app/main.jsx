import {
  View,
  Text,
  ActivityIndicator,
  Alert,
  BackHandler,
  Animated,
  TouchableOpacity,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { WebView } from "react-native-webview";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useEffect, useRef, useState } from "react";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useAudioPlayer } from "expo-audio";
import * as Notifications from "expo-notifications";

// Custom notification sound - Add your own sound file here
const NOTIFICATION_SOUND = require("../assets/sounds/notification.mp3"); // Will be set when you add your custom sound file

// Setup background notification handling
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Injected JavaScript - Fixed for exact browser matching
const INJECTED_JAVASCRIPT = `
  (function() {
    // Only trigger notification for EXACT payment success - no scroll sounds
    const triggerNotification = (type, text) => {
      // Only send if it's actually a booking success or notification
      if (type === 'payment_success' || type === 'message_notification') {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'notification_triggered',
          notificationType: type,
          text: text || 'Notification'
        }));
      }
    };

    // VERY SPECIFIC notification detection - only for real booking success
    const setupNotificationDetection = () => {
      // Only detect actual booking success
      const checkForBookingSuccess = (element, text) => {
        const exactBookingKeywords = [
          'booking confirmed', 'booking successful', 'payment successful',
          'transaction successful', 'booking complete', 'confirm booking'
        ];
        
        // Must be exact match and in a modal/popup/success message
        const isInModal = element.closest('.modal, .popup, .success, .confirmation, [role="dialog"]');
        const hasExactKeyword = exactBookingKeywords.some(keyword => 
          text.toLowerCase().includes(keyword)
        );
        
        return isInModal && hasExactKeyword;
      };

      // Monitor only for new popups/modals - not scroll elements
      const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
          mutation.addedNodes.forEach(function(node) {
            if (node.nodeType === 1) { // Element node
              const element = node;
              const text = element.textContent || '';
              
              // Only trigger for actual booking success modals
              if (checkForBookingSuccess(element, text)) {
                triggerNotification('payment_success', 'Booking Confirmed! 🎉');
              }
            }
          });
        });
      });
      
      observer.observe(document.body, { 
        childList: true, 
        subtree: false // Don't monitor deep changes to avoid scroll triggers
      });
    };

    // DON'T hide any website elements - keep original design
    // Just setup minimal notification detection
    setupNotificationDetection();

    // Message the React Native app when page is ready
    window.ReactNativeWebView.postMessage(JSON.stringify({
      type: 'page_ready',
      url: window.location.href
    }));

    true; // Return true to indicate successful injection
  })();
`;

export default function MainScreen() {
  const insets = useSafeAreaInsets();
  const webViewRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [canGoBack, setCanGoBack] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [error, setError] = useState(null);

  // Audio player for custom notification sound
  const notificationPlayer = useAudioPlayer(NOTIFICATION_SOUND);

  // Handle Android back button
  useEffect(() => {
    const backAction = () => {
      if (canGoBack && webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, [canGoBack]);

  const playNotificationSound = async () => {
    try {
      // Only play sound if custom sound file is added
      if (NOTIFICATION_SOUND) {
        notificationPlayer.seekTo(0); // Reset to beginning
        notificationPlayer.play();
        console.log("🔊 Custom notification sound played!");
      } else {
        console.log("ℹ️ No custom sound file added yet");
      }

      // Always use haptic feedback for better experience
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error("Error playing notification sound:", error);
      // Fallback to just haptic if sound fails
      try {
        await Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        );
      } catch (hapticError) {
        console.error("Error with haptic feedback:", hapticError);
      }
    }
  };

  const handleMessage = (event) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);

      // Filter out sandbox healthcheck messages to keep console clean
      if (data.type === "sandbox:mobile:healthcheck") {
        return; // Don't log healthcheck messages
      }

      switch (data.type) {
        case "page_ready":
          console.log("DCMitra page loaded successfully");
          break;
        case "notification_triggered":
          playNotificationSound();
          break;
        case "console_log":
          console.log("WebView:", data.message);
          break;
        default:
          // Only log unrecognized message types if they're not healthchecks
          console.log("WebView message:", data);
          break;
      }
    } catch (error) {
      // Only log if it's not a healthcheck message
      const message = event.nativeEvent.data;
      if (!message.includes("sandbox:mobile:healthcheck")) {
        console.log("WebView message:", message);
      }
    }
  };

  const handleLoadStart = () => {
    setIsLoading(true);
    setError(null);
  };

  const handleLoadEnd = () => {
    setIsLoading(false);
    // Fade in the WebView once loaded
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  };

  const handleError = (syntheticEvent) => {
    const { nativeEvent } = syntheticEvent;
    console.error("WebView error:", nativeEvent);
    setError("Failed to load DCMitra. Please check your internet connection.");
    setIsLoading(false);
  };

  const handleNavigationStateChange = (navState) => {
    setCanGoBack(navState.canGoBack);
  };

  const handleRetry = () => {
    setError(null);
    setIsLoading(true);
    webViewRef.current?.reload();
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#1E293B" }}>
      <StatusBar style="light" backgroundColor="#1E293B" translucent={false} />

      {/* Error State */}
      {error && (
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            paddingHorizontal: 32,
            paddingTop: insets.top,
            paddingBottom: insets.bottom,
          }}
        >
          <LinearGradient
            colors={["#1E293B", "#334155"]}
            style={{
              flex: 1,
              width: "100%",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 40,
                backgroundColor: "rgba(239, 68, 68, 0.2)",
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 24,
              }}
            >
              <Text style={{ fontSize: 32 }}>⚠️</Text>
            </View>
            <Text
              style={{
                fontSize: 20,
                fontWeight: "600",
                color: "#FFFFFF",
                textAlign: "center",
                marginBottom: 16,
              }}
            >
              Connection Error
            </Text>
            <Text
              style={{
                fontSize: 16,
                color: "#94A3B8",
                textAlign: "center",
                marginBottom: 32,
                lineHeight: 24,
              }}
            >
              {error}
            </Text>
            <TouchableOpacity
              onPress={handleRetry}
              style={{
                backgroundColor: "#0EA5E9",
                paddingVertical: 14,
                paddingHorizontal: 32,
                borderRadius: 12,
              }}
              activeOpacity={0.8}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "600",
                  color: "#FFFFFF",
                }}
              >
                Try Again
              </Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>
      )}

      {/* WebView */}
      {!error && (
        <Animated.View
          style={{
            flex: 1,
            opacity: fadeAnim,
            paddingTop: insets.top,
          }}
        >
          <WebView
            ref={webViewRef}
            source={{ uri: "https://mksharma.vercel.app" }}
            injectedJavaScript={INJECTED_JAVASCRIPT}
            onMessage={handleMessage}
            onLoadStart={handleLoadStart}
            onLoadEnd={handleLoadEnd}
            onError={handleError}
            onNavigationStateChange={handleNavigationStateChange}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            startInLoadingState={true}
            showsVerticalScrollIndicator={false}
            showsHorizontalScrollIndicator={false}
            allowsBackForwardNavigationGestures={true}
            style={{
              backgroundColor: "transparent",
            }}
            // Browser-exact matching settings
            pullToRefreshEnabled={true}
            bounces={true}
            scrollEnabled={true}
            scalesPageToFit={false}
            userAgent="Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1"
            // Security and privacy settings
            thirdPartyCookiesEnabled={true}
            sharedCookiesEnabled={true}
            // Performance settings
            cacheEnabled={true}
            // iOS specific props for exact browser behavior
            allowsInlineMediaPlaybook={true}
            mediaPlaybackRequiresUserAction={false}
            // Advanced settings for exact website rendering
            mixedContentMode="always"
            overScrollMode="always"
            nestedScrollEnabled={true}
            // Disable any WebView modifications
            injectedJavaScriptBeforeContentLoaded=""
            hideKeyboardAccessoryView={false}
            keyboardDisplayRequiresUserAction={true}
          />
        </Animated.View>
      )}

      {/* Loading Overlay */}
      {isLoading && !error && (
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "#1E293B",
            justifyContent: "center",
            alignItems: "center",
            paddingTop: insets.top,
          }}
        >
          <LinearGradient
            colors={["#1E293B", "#334155"]}
            style={{
              flex: 1,
              width: "100%",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 40,
                backgroundColor: "#0EA5E9",
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 32,
                shadowColor: "#0EA5E9",
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.8,
                shadowRadius: 20,
                elevation: 20,
              }}
            >
              <Text
                style={{
                  fontSize: 24,
                  fontWeight: "bold",
                  color: "#FFFFFF",
                }}
              >
                DC
              </Text>
            </View>

            <ActivityIndicator
              size="large"
              color="#0EA5E9"
              style={{ marginBottom: 16 }}
            />
            <Text
              style={{
                fontSize: 16,
                color: "#94A3B8",
                textAlign: "center",
              }}
            >
              Loading DCMitra...
            </Text>
          </LinearGradient>
        </View>
      )}
    </View>
  );
}
