import { NavigationContainer } from "@react-navigation/native";
import RootNavigator from "./navigation/RootNavigator";
import AuthProvider from "./providers/AuthProvider";
import I18nProvider from "./providers/I18nProvider";
import { ThemeProvider } from "../../src/features/shared/theme/ThemeProvider"

export default function AppRoot() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <AuthProvider>
          <NavigationContainer>
            <RootNavigator />
          </NavigationContainer>
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
