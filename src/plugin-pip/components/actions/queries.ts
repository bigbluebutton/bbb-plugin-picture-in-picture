export const CURRENT_USER_QUERY = `
  subscription UserCurrent {
    user_current {
      userId
      name
      avatar
      color
      isModerator
      locked
      voice {
        muted
        talking
        joined
        listenOnly
        listenOnlyInputDevice
      }
    }
  }
`;

export interface CurrentUserSubscriptionResult {
  user_current?: {
    userId: string;
    name: string;
    avatar: string | null;
    color: string | null;
    isModerator: boolean;
    locked: boolean;
    voice?: {
      muted: boolean;
      talking: boolean;
      joined: boolean;
      listenOnly: boolean;
      listenOnlyInputDevice: boolean;
    };
  }[];
}
