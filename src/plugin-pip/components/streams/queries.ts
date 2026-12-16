export const VIDEO_STREAMS_SUBSCRIPTION = `
  subscription VideoStreams {
    user_camera {
      streamId
      user {
        name
        userId
      }
      voice {
        talking
      }
    }
  }
`;

export interface VideoStreamsSubscriptionResult {
  user_camera?: {
    streamId: string
    user: {
      name: string
      userId: string
    };
    voice?: {
      talking: boolean;
    };
  }[];
}

export const USERS_SUBSCRIPTION = `
  subscription Users($limit: Int) {
    user(
      where: {
        isSharingCamera: { _eq: false },
      },
      limit: $limit,
      order_by: [
        { nameSortable: asc },
        { userId: asc },
      ],
    ) {
      userId
      name
      avatar
      color
      voice {
        talking
      }
    }
  }
`;

export interface UsersSubscriptionResult {
  user?: {
    userId: string;
    name: string | null;
    avatar: string | null;
    color: string | null;
    voice?: { talking: boolean };
  }[];
}

export const SCREENSHARE = `
  subscription Screenshare {
    screenshare {
      stream
    }
  }
`;

export interface ScreenshareSubscriptionResult {
  screenshare: {
    stream: string;
  }[];
}

/*
 * The current user, field for field as the client asks for it:
 * bigbluebutton-html5/imports/ui/core/graphql/queries/currentUserSubscription.ts
 *
 * The client keeps one live subscription per distinct query + variables and shares it with the
 * plugins, so an identical one (Patched_ prefix and empty variables included) reads what the
 * client already receives instead of opening another. If the two differ it still works, with a
 * subscription of its own.
 */
export const CURRENT_USER_SUBSCRIPTION = `
subscription Patched_userCurrentSubscription {
  user_current {
    authToken
    avatar
    webcamBackground
    away
    clientType
    color
    ejectReason
    ejectReasonCode
    ejected
    reactionEmoji
    extId
    guest
    guestStatus
    whiteboardWriteAccess
    inactivityWarningDisplay
    inactivityWarningTimeoutSecs
    isDialIn
    isModerator
    logoutUrl
    currentlyInMeeting
    joinErrorCode
    joinErrorMessage
    joined
    locked
    loggedOut
    mobile
    bot
    name
    nameSortable
    pinned
    presenter
    raiseHand
    requestedPresenter
    registeredAt
    requestedUnmuteByMod
    role
    speechLocale
    captionLocale
    userId
    meeting {
      ended
      endedReasonCode
      endedByUserName
      logoutUrl
    }
    lastBreakoutRoom {
      isUserCurrentlyInRoom
      sequence
      shortName
    }
    breakoutRoomsSummary {
        totalOfBreakoutRooms
        totalOfIsUserCurrentlyInRoom
        totalOfShowInvitation
        totalOfJoinURL
    }
    cameras {
      streamId
    }
    voice {
      joined
      spoke
      listenOnly
      deafened
      listenOnlyInputDevice
    }
    userLockSettings {
      disablePublicChat
    }
    sessionCurrent {
      enforceLayout
    }
    livekitRooms(order_by: { roomName: asc }) {
      roomName
      purpose
      token
    }
  }
}
`;

// Stable, and the same the client uses
export const CURRENT_USER_OPTIONS = { variables: {} };

export interface OwnUserSubscriptionResult {
  user_current?: {
    userId: string;
    name: string;
    avatar: string | null;
    color: string | null;
    isModerator: boolean;
    locked: boolean;
  }[];
}
