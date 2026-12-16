import * as React from 'react';
import {
  LayoutPresentationAreaUiDataNames,
  type MeetingData,
  PluginApi,
  PresentationWhiteboardUiDataNames,
  UiLayouts,
} from 'bigbluebutton-html-plugin-sdk';
import {
  type VideoStreamsSubscriptionResult,
  SCREENSHARE,
  ScreenshareSubscriptionResult,
  VIDEO_STREAMS_SUBSCRIPTION,
  USERS_SUBSCRIPTION,
  type UsersSubscriptionResult,
  CURRENT_USER_OPTIONS,
  CURRENT_USER_SUBSCRIPTION,
  type OwnUserSubscriptionResult,
} from './queries';
import { MAX_TILES } from './utils';
import { addOwnAvatar, addOwnCameras } from './own-user';
import { useCurrentUserVoice } from '../actions/hooks';

export const useVideoStreams = (pluginApi: PluginApi) => {
  const response = pluginApi.useCustomSubscription!<VideoStreamsSubscriptionResult>(
    VIDEO_STREAMS_SUBSCRIPTION,
  );
  const { data: currentUser } = pluginApi.useCurrentUser() ?? {};
  const talking = useCurrentUserVoice(pluginApi)?.talking;
  const data = React.useMemo(
    () => addOwnCameras(response?.data, currentUser, talking),
    [response?.data, currentUser, talking],
  );
  return { ...response, data };
};

const pickHideUserList = (meeting: MeetingData) => ({ lockSettings: meeting.lockSettings });

export const useUsers = (pluginApi: PluginApi) => {
  const response = pluginApi.useCustomSubscription!<UsersSubscriptionResult>(
    USERS_SUBSCRIPTION,
    { variables: { limit: MAX_TILES } },
  );
  const { data: currentUser } = pluginApi.useCurrentUser() ?? {};
  const { data: meeting } = pluginApi.useMeetingData(pickHideUserList) ?? {};
  const { data: ownUserData } = pluginApi.useCustomSubscription!<OwnUserSubscriptionResult>(
    CURRENT_USER_SUBSCRIPTION,
    CURRENT_USER_OPTIONS,
  );
  const ownUser = ownUserData?.user_current?.[0];
  const talking = useCurrentUserVoice(pluginApi)?.talking;
  const isSharingCamera = Boolean(currentUser?.cameras?.length);
  const hideUserList = Boolean(meeting?.lockSettings?.hideUserList);
  const data = React.useMemo(
    () => addOwnAvatar(response?.data, ownUser, talking, isSharingCamera, hideUserList),
    [response?.data, ownUser, talking, isSharingCamera, hideUserList],
  );
  return { ...response, data };
};

export const useScreenshare = (pluginApi: PluginApi) => {
  const response = pluginApi.useCustomSubscription!<ScreenshareSubscriptionResult>(
    SCREENSHARE,
  );
  return response;
};

export const usePresentationAreaOpen = (pluginApi: PluginApi) => {
  const content = pluginApi.useUiData!(
    LayoutPresentationAreaUiDataNames.CURRENT_ELEMENT,
    [{ currentElement: UiLayouts.WHITEBOARD, isOpen: true }],
  );
  // The last open element is the one on top of the presentation area
  const visible = [...content].reverse().find((element) => element.isOpen);
  return visible?.currentElement === UiLayouts.WHITEBOARD;
};

const SLIDE_SNAPSHOT_INTERVAL_MS = 5000;

interface PresentationSnapshot {
  image: string | null;
  isLoading: boolean;
}

export const usePresentationSnapshot = (
  pluginApi: PluginApi,
  enabled: boolean,
  /**
   * Window whose timers drive the refresh. The main document is hidden while
   * the plugin runs and browsers throttle timers there to roughly once a
   * minute, which would stall the slide; the PiP window is visible.
   */
  pipWindow?: Window,
): PresentationSnapshot => {
  const [image, setImage] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  React.useEffect(() => {
    if (!enabled) {
      setImage(null);
      setIsLoading(false);
      return undefined;
    }

    setIsLoading(true);

    const update = () => {
      const getter = pluginApi?.getUiData;
      if (!getter) {
        setIsLoading(false);
        return;
      }
      getter(PresentationWhiteboardUiDataNames.CURRENT_PAGE_SNAPSHOT).then((data) => {
        setImage(data?.base64Png ?? null);
        setIsLoading(false);
      }).catch(() => {
        setIsLoading(false);
        // eslint-disable-next-line no-console
        console.warn('Couldn\'t refresh snapshot of current slide');
      });
    };

    update();
    const timerWindow = pipWindow ?? window;
    const intervalId = timerWindow.setInterval(update, SLIDE_SNAPSHOT_INTERVAL_MS);
    return () => {
      timerWindow.clearInterval(intervalId);
    };
  }, [pluginApi, enabled, pipWindow]);

  return { image, isLoading };
};
