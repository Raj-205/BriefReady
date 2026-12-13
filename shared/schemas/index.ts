import type { ProjectType, Slot } from '../types';
import website from './website.json';
import mobile from './mobile-app.json';
import logo from './logo-branding.json';
import video from './video.json';
import automation from './automation-data.json';
import generic from './generic.json';

export const MAPS = {
  website, 'mobile-app': mobile, 'logo-branding': logo,
  video, 'automation-data': automation, generic,
} as Record<ProjectType, Slot[]>;
