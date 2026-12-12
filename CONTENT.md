# Course notes

This is a new introductory curriculum. The catalog includes the 44 targets identified in the [research notes](research/findings.md) plus a new Slovenian course. Slovenian has 140 units with 560 entries and 21 situation drills, including six local scenarios. Its language tag is sl-SI. Greeting references include the [Slovenian tourism board](https://www.slovenia.info/en/stories/learn-about-the-people-of-slovenia) and [Slovene common expressions](https://www.slov.si/sft/common.htm). The original course still needs fluent-speaker review. English serves as the prompt language except when learning English. Each target has original lists and practice logic. The course matrix, third-party exercises, original app text and audio were not copied into the product.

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

Keep fictional-language tracks in local evaluation pending rights review. See the [Dentons memo on constructed languages](https://conlang.org/cms/wp-content/uploads/Dentons-Conlang-Memo-public-version.pdf).

## Adding a lesson

Append four items to the appropriate course in public/courses.js, keeping existing IDs stable. Each new unit needs a title, an icon ID available in icons.svg and a short description. Make sure the related hints match. The UI generates recognition and reverse questions. Add an optional situation with four distinct cues in public/scenes.js. Check course eligibility before sharing situations between languages. Run the tests and verify both directions in the browser.
