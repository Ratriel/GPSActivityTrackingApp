import type { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

import type { SportType } from '../types/activity';

export type SportIconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

export interface SportMeta {
    label: string;
    icon: SportIconName;
}

export const SPORT_META: Record<SportType, SportMeta> = {
    running: { label: 'Running', icon: 'run' },
    walking: { label: 'Walking', icon: 'walk' },
    hiking: { label: 'Hiking', icon: 'hiking' },
    cycling: { label: 'Cycling', icon: 'bike' },
};