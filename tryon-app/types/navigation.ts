/**
 * Navigation Types
 */

export type RootStackParamList = {
  TryOn: undefined;
  Profile: undefined;
  Settings: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
