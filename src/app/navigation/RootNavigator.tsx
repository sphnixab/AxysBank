import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import SplashScreen from "../../features/auth/screens/SplashAuthScreen";
import LoginScreen from "../../features/auth/screens/LoginScreen";
import WelcomeScreen from "../../features/auth/screens/WelcomeScreen";
import SignUpEmailScreen from "../../features/auth/screens/SignUpEmailScreen";
import VerifyEmailScreen from "../../features/auth/screens/VerifyEmailScreen";
import SignUpStepsScreen from "../../features/auth/screens/SignUpStepsScreen";
import PinUnlockScreen from "../../features/auth/screens/PinUnlockScreen";
import SetupBiometricsScreen from "../../features/auth/screens/SetupBiometricsScreen";
import RegisterPinScreen from "../../features/auth/screens/RegisterPinScreen";

// TODO: create this screen
import DashboardScreen from "../../features/auth/screens/Dashboard";

// TODO: if you have a Login screen (email+password)
export type RootStackParamList = {
  Splash: undefined;

  // Auth
  Welcome: undefined;
  Login: undefined;
  SignUp: undefined;
  VerifyEmail: { email: string } | undefined;
  SignUpSteps: undefined;
  RegisterPin: undefined; 

  // Locks
  PinUnlock: undefined;
  SetupBiometrics: undefined;

  // App
  Dashboard: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
      initialRouteName="Splash"
    >
      <Stack.Screen name="Splash" component={SplashScreen} />

      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="SignUp" component={SignUpEmailScreen} />
      <Stack.Screen name="VerifyEmail" component={VerifyEmailScreen} />
      <Stack.Screen name="SignUpSteps" component={SignUpStepsScreen} />

      <Stack.Screen name="PinUnlock" component={PinUnlockScreen} />
      <Stack.Screen name="RegisterPin" component={RegisterPinScreen} />
      <Stack.Screen name="SetupBiometrics" component={SetupBiometricsScreen} />

      <Stack.Screen name="Dashboard" component={DashboardScreen} />
    </Stack.Navigator>
  );
}
