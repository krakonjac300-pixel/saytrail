# Course notes

This is a new introductory curriculum. The original library covered the 44 targets in the [research notes](research/findings.md) plus Slovenian. See the [current catalog](CATALOG.md) for active and previous courses.

Version 1.8 adds 27 starter courses. Each includes 20 introductory entries and 400 picture labels from Unicode CLDR 48 in public/pictures.js. The Unicode notice in public/library.js applies to both files. The country flags use [flag-icons](https://github.com/lipis/flag-icons) 7.9.0 under the [MIT license](Flags-License.txt). The German continuation at stages 151 and 152, short stories and station, hotel and scheduling dialogues are original drafts.

The guided Slovenian course has 140 units with 560 entries and 21 situation drills, including six local scenarios. Its language tag is sl-SI. Greeting references include the [Slovenian tourism board](https://www.slovenia.info/en/stories/learn-about-the-people-of-slovenia) and [Slovene common expressions](https://www.slov.si/sft/common.htm). The original course still needs fluent-speaker review. English serves as the prompt language except when learning English. Each target has original lists and practice logic. The course matrix, third-party exercises, original app text and audio were not copied into the product.

The Slovenian path keeps the original 96 entries at their previous indices. The course adds 116 lessons, weekly readings, sentence completion and open responses. The [University of Ljubljana exam overview](https://www.centerslo.si/en/exams/slovene-language-exams/the-basic-level-exam/) informed the mix of skills. The [Greenberg reference grammar](https://fran.si/slovnice-in-pravopisi/pdf/2006Greenberg.pdf) provides background on forms and cases. This independent practice course has no exam affiliation or certified level. The weekly texts, questions and model responses are original drafts.

Translations are drafts. Fluent reviewers should check naturalness, regional forms, gender, register, script, diacritics, acceptable alternatives and audio. For example, the meaning of a yes or no answer can depend on the verb. Some prompts use specific contexts for this reason. Basic Chinese numbers share written forms across varieties. Shanghainese requires an appropriate voice. Latin includes modern vocabulary. In High Valyrian, number forms vary with agreement.

## Reference notes for short tracks

The following sources informed checks of individual words and number forms. They do not signify endorsement, licensing or production approval.

* [Navajo numbers](https://www.omniglot.com/language/numbers/navajo.htm) and [phrases](https://www.omniglot.com/language/phrases/navajo.php)
* [Hawaiian numbers](https://www.omniglot.com/language/numbers/hawaiian.htm) and [phrases](https://www.omniglot.com/language/phrases/hawaiian.php)
* [Guaraní numbers](https://www.omniglot.com/language/numbers/guarani.htm) and [phrases](https://omniglot.com/language/phrases/guarani.htm)
* [Shanghainese numbers](https://omniglot.com/language/numbers/shanghainese.htm) and [phrases](https://omniglot.com/language/phrases/shanghainese.php)
* [Cantonese numbers](https://www.omniglot.com/language/numbers/cantonese.htm) and [phrases](https://omniglot.com/language/phrases/cantonese.php)
* [Klingon Language Institute](https://www.kli.org/about-klingon/klingon-phrases/) and [numbers](https://omniglot.com/language/numbers/klingon.htm)
* [High Valyrian words](https://dedalvs.com/work/house-of-the-dragon/misc/hv_glyph_list_newer.pdf) and [numbers](https://www.omniglot.com/language/numbers/highvalyrian.htm)

The fictional-language vocabulary is experimental. Seek a rights review before commercial use. See the [Dentons memo on constructed languages](https://conlang.org/cms/wp-content/uploads/Dentons-Conlang-Memo-public-version.pdf).

## Supplemental data

The [catalog](CATALOG.md) lists the original course sizes and additional lessons. Each entry in the bundled library has a word or phrase, a cue and a source field. Attribution travels with the web files, source code and Android package. Open a word in Pronunciation to see its source.

* T followed by two sentence IDs and author names marks a linked pair from [Tatoeba](https://tatoeba.org/en/downloads), including selections via [Charles Kelly's ManyThings files](https://www.manythings.org/anki/). The first ID identifies the English sentence. For example, use the number in place of ID at `https://tatoeba.org/en/sentences/show/ID`. These texts are credited to the named contributors under [CC BY 2.0 France](https://creativecommons.org/licenses/by/2.0/fr/). The app normalizes whitespace and Unicode, groups examples by theme and reverses the prompts for English. Separately licensed recordings from Tatoeba and Lingua Libre are listed by speaker and source in [recording credits](RECORDINGS.md).
* Picture keys and C mark labels selected from [Unicode CLDR 48](https://unicode.org/Public/cldr/48/), including calendar, place and language names. Unicode License v3 and the copyright notice are included in [the data file](public/library.js). Pictures use the device's emoji fonts. A label describes the image and may include an adjective.
* W marks simplified glosses from [English Wiktionary](https://en.wiktionary.org/wiki/Wiktionary:Copyrights) via [Kaikki and Wiktextract](https://kaikki.org/dictionary/). See each headword's page history for contributors. The adapted dictionary material is distributed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The app selects senses, shortens glosses, normalizes text and groups words. Some headwords have other meanings.
* O marks additional High Valyrian study prompts. See the reference above.

The expansion uses selected source subsets. English cue filtering, topic assignment and deduplication are automated. Native speakers have not checked all these pairings. A single expected answer may reject another valid translation. Some Wu examples may reflect different local usage. Report the course, lesson, displayed example and correction. Avoid sending personal recordings.

## Adding a lesson

Append a new topic with a multiple of four items to the end of the course in public/library.js. The first 420 lessons are stored separately and must retain their size and order to preserve saved IDs. Each topic needs a title, text, prompts and source keys. The UI derives icons and descriptions. The UI generates recognition and reverse questions. Existing situation drills refer to original material only. Check course eligibility before sharing situations between languages. Run the tests and verify both directions in the browser.

## Placement and German practice in version 1.7

The German test in public/placement.js samples short written responses and reading comprehension. Each five-question round includes two typed answers. Scoring requires four correct responses to advance. The German prompts accept keyboard equivalents for umlauts and ß. The initial result is a recommendation based on this sample. The difficulty and cutoffs have not been calibrated against an external exam.

German stages 1 and 2 cover the introductory material. The next 143 stages are a mixed vocabulary library. The test can route learners directly into five new stages, numbered 146 through 150. The new material in public/german.js covers cases and past events, linking ideas, conditions, reported claims and nuance. These original lessons append to the existing catalog. Earlier IDs and saved session references remain unchanged.

Other courses sample one or two introductory stages. The Slovenian test samples the first two weeks. Skipping an introduction grants access to the next part of the plan without awarding any lesson or checkpoint results.

## Practice material in version 1.6

The general plan rotates through the start of each topic before revisiting it. The original Slovenian weekly path remains separate. These stages organize practice and recall. Topic order is not a validated difficulty scale.

The café dialogues and coaching notes in public/dialogues.js are original drafts. The other six courses use existing examples for the response and number challenges. A match means that the learner reproduced an accepted sample. A fluent speaker may offer a different correct answer. The optional local model can generate mistakes. Its replies do not enter the course or affect learner scores.

## Pronunciation review

The automated tests check voice routing for all 72 courses, preservation of characters and the text sent to speech engines. They cannot validate how a device pronounces that text. Android reports [voice quality and network requirements](https://developer.android.com/reference/android/speech/tts/Voice). Browsers report [whether the service runs locally](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService).

To review a course, run `node review-speech.mjs review-sl.csv sl` or omit the course ID to get all examples. The generated UTF-8 worksheet starts with every item marked Unreviewed. Use a fresh filename for each export.

1. Ask a fluent speaker familiar with the course variety to open Pronunciation and use the matching example number. Tapping the phrasebook text jumps to an item. The last 56 numbered examples for Slovenian are weekly readings and model answers. Unnumbered rows come from the guided conversations in Practice. Check both reply variants. A recording URL identifies a contributor clip available in Automatic mode.
2. Record device, engine and voice. Listen at both speeds. Check word stress, vowels, names, tone, homographs, numbers and phrasing. Compare questionable readings with a reliable dictionary or a second fluent speaker.
3. Record an acceptable reading or a specific correction in the notes. When reporting an issue, include the course, example, intended reading and voice name. Omit personal device identifiers and learner data. Recheck corrections on the same engine and another supported engine.

A review applies to the tested voice and engine version. It cannot certify every other device. Regional filters are intentionally conservative. Mandarin, Cantonese and Shanghainese have separate matching rules. Japanese playback supplies kana for selected ambiguous standalone written forms. See the [Japan Foundation vocabulary guide](https://marugoto.jpf.go.jp/assets/docs/download/elementary1_c/MarugotoElementary1CompetencesVocabularyIndex2_CNT.pdf) for common everyday readings.

The Slovenian stress guide for “Kako ti je ime?” uses [Fran on kako](https://fran.si/iskanje?FilteredDictionaryIds=134&Query=kako&View=1) and [Fran on ime](https://fran.si/iskanje?Query=ime). The marks show stress to the learner. The written course answers and spoken input retain standard spelling.
