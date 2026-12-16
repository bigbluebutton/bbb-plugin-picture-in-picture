import { describe, it, expect } from 'vitest';
import { addOwnAvatar, addOwnCameras } from '../../../../../src/plugin-pip/components/streams/own-user';

const camera = (streamId: string, userId: string) => ({
  streamId, user: { userId, name: userId }, voice: { talking: false },
});

describe('addOwnCameras', () => {
  const me = { userId: 'me', name: 'Me', cameras: [{ streamId: 'mine-1' }, { streamId: 'mine-2' }] };

  it('adds only the own webcams the server left out', () => {
    const data = { user_camera: [camera('mod', 'mod'), camera('mine-1', 'me')] };
    expect(addOwnCameras(data, me, true)?.user_camera).toEqual([
      ...data.user_camera,
      { streamId: 'mine-2', user: { userId: 'me', name: 'Me' }, voice: { talking: true } },
    ]);
  });

  it('returns the same object when there is nothing to add', () => {
    const complete = { user_camera: [camera('mine-1', 'me'), camera('mine-2', 'me')] };
    expect(addOwnCameras(complete, me, false)).toBe(complete);
    const others = { user_camera: [camera('mod', 'mod')] };
    expect(addOwnCameras(others, { ...me, cameras: [] }, false)).toBe(others);
    expect(addOwnCameras(others, undefined, false)).toBe(others);
    expect(addOwnCameras(undefined, me, false)).toBeUndefined();
  });
});

describe('addOwnAvatar', () => {
  const me = {
    userId: 'me', name: 'Me', avatar: '', color: '#123456', isModerator: false, locked: true,
  };
  const data = {
    user: [{
      userId: 'mod', name: 'Mod', avatar: '', color: '#654321',
    }],
  };

  it('adds a locked viewer while the user list is hidden', () => {
    expect(addOwnAvatar(data, me, false, false, true)?.user).toEqual([
      ...data.user,
      {
        userId: 'me', name: 'Me', avatar: '', color: '#123456', voice: { talking: false },
      },
    ]);
  });

  it('changes nothing when the server lists the user or they have no avatar tile', () => {
    expect(addOwnAvatar(data, me, false, false, false)).toBe(data);
    expect(addOwnAvatar(data, me, false, true, true)).toBe(data);
    expect(addOwnAvatar(data, { ...me, locked: false }, false, false, true)).toBe(data);
    expect(addOwnAvatar(data, { ...me, isModerator: true }, false, false, true)).toBe(data);
    const listed = { user: [...data.user, { ...me }] };
    expect(addOwnAvatar(listed, me, false, false, true)).toBe(listed);
  });
});
