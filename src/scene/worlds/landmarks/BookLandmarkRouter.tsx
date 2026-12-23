import React from 'react';
import {
  renderPentateuchHistoryLandmark,
  type LandmarkSharedProps,
} from './pentateuchHistoryLandmarks';
import { renderPoetryProphetsLandmark } from './poetryProphetsLandmarks';
import { renderNewTestamentLandmark } from './newTestamentLandmarks';

export interface BookLandmarkProps extends LandmarkSharedProps {
  osis: string;
}

/**
 * Routes each of the 66 canonical Bible books to its own dedicated,
 * Bible-accurate 3D centerpiece assembly.
 */
export const BookLandmark: React.FC<BookLandmarkProps> = ({ osis, ...shared }) => {
  const node =
    renderPentateuchHistoryLandmark(osis, shared) ??
    renderPoetryProphetsLandmark(osis, shared) ??
    renderNewTestamentLandmark(osis, shared);

  return <>{node}</>;
};
