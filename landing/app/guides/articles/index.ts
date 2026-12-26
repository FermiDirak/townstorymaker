import type { ComponentType } from 'react';
import FirstCodingAgent from './FirstCodingAgent';
import FirstLine from './FirstLine';
import FixAShot from './FixAShot';
import MakeACharacter from './MakeACharacter';
import MakeASeries from './MakeASeries';
import MakeMoney from './MakeMoney';
import MakeYourFirstVideo from './MakeYourFirstVideo';
import NoViews from './NoViews';
import PostYourVideo from './PostYourVideo';
import ReactionFaces from './ReactionFaces';
import ScriptTemplate from './ScriptTemplate';
import StoryIdeas from './StoryIdeas';
import TwistEnding from './TwistEnding';
import ViralLook from './ViralLook';
import WhatYouNeed from './WhatYouNeed';
import WithoutRobloxStudio from './WithoutRobloxStudio';

/** The guides that are written, by slug. The rest show as “Coming soon”. */
export const articles: Partial<Record<string, ComponentType>> = {
  'make-your-first-video': MakeYourFirstVideo,
  'what-you-need': WhatYouNeed,
  'without-roblox-studio': WithoutRobloxStudio,
  'first-coding-agent': FirstCodingAgent,
  'story-ideas': StoryIdeas,
  'script-template': ScriptTemplate,
  'first-line': FirstLine,
  'twist-ending': TwistEnding,
  'make-a-character': MakeACharacter,
  'reaction-faces': ReactionFaces,
  'viral-look': ViralLook,
  'fix-a-shot': FixAShot,
  'post-your-video': PostYourVideo,
  'no-views': NoViews,
  'make-a-series': MakeASeries,
  'make-money': MakeMoney,
};
