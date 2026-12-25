import { splitWords } from '../../../../../shared/Script';
import type { Voice } from '../../../../../shared/Voice';
import alignWords from '../../../../../shared/alignWords';
import errorMessage from '../../../../../shared/errorMessage';
import EpisodeAudio, { SAMPLE_RATE } from '../episode/EpisodeAudio';
import type EpisodeStage from '../episode/EpisodeStage';

export default async function alignVoice(stage: EpisodeStage, files: string[]): Promise<Voice> {
  const { paragraphs } = stage.script;
  const audio = new EpisodeAudio(stage);
  const align = async (file: string, text: string) => {
    const samples = (await audio.load(file)).getChannelData(0);
    try {
      return alignWords(splitWords(text), samples, SAMPLE_RATE);
    } catch (error) {
      throw new Error(`${file}: ${errorMessage(error)}`, { cause: error });
    }
  };

  let voice: Voice;
  if (files.length === 1) {
    const words = await align(files[0], paragraphs.join(' '));
    let firstWord = 0;
    voice = {
      clips: paragraphs.map((text) => {
        const count = splitWords(text).length;
        firstWord += count;
        return { text, file: files[0], words: words.slice(firstWord - count, firstWord) };
      }),
    };
  } else if (files.length === paragraphs.length) {
    voice = {
      clips: await Promise.all(files.map(async (file, index) => (
        { text: paragraphs[index], file, words: await align(file, paragraphs[index]) }
      ))),
    };
  } else {
    throw new Error(`The script has ${paragraphs.length} paragraphs but there are ${files.length} recordings. Use one per paragraph, or one for the whole script.`);
  }
  return voice;
}
