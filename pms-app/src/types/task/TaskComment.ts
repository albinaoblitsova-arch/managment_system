import type { ShortUserInfo } from '../../api/user/contracts';
import type { ISODateTime } from '../../utils/opaque/iso-date';

export type TaskComment = {
    id: string;
    text: string;
    datetime: ISODateTime;
    author: ShortUserInfo;
};
