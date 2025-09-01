// Demo notification sound file
// This file represents where you would place your custom notification sound
// Currently using online sound URL for demo purposes

export const DEMO_NOTIFICATION_SOUND = "https://actions.google.com/sounds/v1/notifications/notification_simple.ogg";

// Alternative demo sounds:
export const ALTERNATIVE_SOUNDS = {
  BELL: "https://actions.google.com/sounds/v1/alarms/medium_bell.ogg",
  GENTLE: "https://actions.google.com/sounds/v1/alarms/gentle_wake.ogg",
  SIMPLE: "https://actions.google.com/sounds/v1/notifications/notification_simple.ogg"
};

// Instructions for adding custom sound:
// 1. Place your notification.mp3 file in this folder
// 2. Import it as: import NotificationSound from '../assets/sounds/notification.mp3'
// 3. Replace the URL in main.jsx with the import