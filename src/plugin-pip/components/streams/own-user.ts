import { type CurrentUserData } from 'bigbluebutton-html-plugin-sdk';
import { type CurrentUserSubscriptionResult } from '../actions/queries';
import { type UsersSubscriptionResult, type VideoStreamsSubscriptionResult } from './queries';

type OwnUser = CurrentUserSubscriptionResult['user_current'][number];
type OwnCameras = Pick<CurrentUserData, 'userId' | 'name' | 'cameras'>;

/*
 * While the lock settings hide the viewers from each other, the server may leave a locked
 * viewer out of `user` and `user_camera` even when the one asking is that same viewer. Their
 * own data is always in `user_current`, so it is completed from there.
 */

/** Adds the own webcams the server left out; the same object when none is missing. */
export const addOwnCameras = (
  data: VideoStreamsSubscriptionResult | undefined,
  currentUser: OwnCameras | undefined,
  talking: boolean | undefined,
): VideoStreamsSubscriptionResult | undefined => {
  if (!data?.user_camera || !currentUser?.cameras?.length) return data;

  const listed = new Set(data.user_camera.map(({ streamId }) => streamId));
  const missing = currentUser.cameras.filter(({ streamId }) => !listed.has(streamId));
  if (!missing.length) return data;

  return {
    ...data,
    user_camera: [
      ...data.user_camera,
      ...missing.map(({ streamId }) => ({
        streamId,
        user: { name: currentUser.name, userId: currentUser.userId },
        voice: { talking: Boolean(talking) },
      })),
    ],
  };
};

/** Adds the own avatar of a locked viewer while the user list is hidden from them. */
export const addOwnAvatar = (
  data: UsersSubscriptionResult | undefined,
  ownUser: OwnUser | undefined,
  isSharingCamera: boolean,
  hideUserList: boolean,
): UsersSubscriptionResult | undefined => {
  if (!data?.user || !ownUser || isSharingCamera) return data;
  if (!hideUserList || !ownUser.locked || ownUser.isModerator) return data;
  if (data.user.some(({ userId }) => userId === ownUser.userId)) return data;

  const {
    userId, name, avatar, color, voice,
  } = ownUser;
  return {
    ...data,
    user: [...data.user, {
      userId, name, avatar, color, voice: { talking: Boolean(voice?.talking) },
    }],
  };
};
