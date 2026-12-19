import type { SlideDef } from '../types'
import { authors } from './authors'
import { coverWall } from './coverWall'
import { finished } from './finished'
import { firstLast } from './firstLast'
import { intro } from './intro'
import { longest } from './longest'
import { months } from './months'
import { pages } from './pages'
import { persona } from './persona'
import { quote } from './quote'
import { summary } from './summary'
import { timeOfDay } from './timeOfDay'
import { word } from './word'

/** Slides play in this order. A slide is skipped when it has no data to show. */
export const SLIDES: SlideDef[] = [intro, finished, pages, firstLast, months, timeOfDay, authors, persona, longest, quote, word, coverWall, summary]
