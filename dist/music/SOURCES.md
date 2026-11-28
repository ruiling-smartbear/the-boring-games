# Piano score data sources

Retrieved 2026-11-28. These are score-derived note events, not recordings. Public-domain / CC0 score data remains separate from The Boring Games code copyright (Ruilin Gao and Lin Zhong).

| Asset | Edition and source | Rights |
| --- | --- | --- |
| `bumblebee.json` | Nikolai Rimsky-Korsakov, *Flight of the Bumblebee*. [Noctave piano-reduction edition](https://noctavepiano.com/en/sheet-music/rimski-vol-du-bourdon/), derived from the [2017 MuseScore transcription](https://musescore.com/user/23708136/scores/4413561). [Exact MusicXML download](https://noctavepiano.com/partitions/rimski-vol-du-bourdon/rimski-vol-du-bourdon.mxl). | Composition public domain. Noctave explicitly releases its edition as [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), both on its page and in the MusicXML `rights` field. This is the original interlude's piano reduction, not a Rachmaninoff/Cziffra arrangement. |
| `moonlight.json` | Ludwig van Beethoven, *Piano Sonata No. 14*, Op. 27 No. 2, first movement. [Wikimedia Commons file page](https://commons.wikimedia.org/wiki/File:Moonlight_Sonata.mid), uploaded by Dbenbenn on 2005-12-04 from Mutopia; Berners 1908 / A. Winterberger source. [Exact MIDI download](https://upload.wikimedia.org/wikipedia/commons/7/7b/Moonlight_Sonata.mid). | That historical MIDI is explicitly marked public domain on its file page and upload record. Its embedded metadata identifies GNU LilyPond 2.0.2 and generation on 2004-02-03. The current Mutopia id 276 edition has different licensing; it was **not** used. |
| `gymnopedie.json` | Erik Satie, *Gymnopédie No. 1*. [Mutopia ID 37](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=37), edition Mutopia-2014/12/14-37, maintainer Evin Robertson, source Dover Edition. [Exact MIDI download](https://www.mutopiaproject.org/ftp/SatieE/gymnopedie_1/gymnopedie_1.mid). | Mutopia explicitly labels this edition Public Domain. |

## Transformation

Each JSON contains the opening sixty seconds of note onsets at the source tempo, retaining both piano staves. Notes already started may finish after sixty seconds (up to 63 seconds). MIDI pitches use middle C = 60. No invented substitute melodies were added.

MIDI tempo maps and note-on/note-off durations were decoded directly. MusicXML pitches (including accidentals), divisions, backup/forward positions, simultaneous chord notes, ties, and the written 144 bpm tempo were decoded directly. The Bumblebee excerpt ends before the later repeat, so repeat expansion is unnecessary.

Onsets within 12 ms are grouped. A group is capped at six unique pitches, retaining the lowest two and highest four when needed. `duration` is the longest duration in the group; optional `noteDurations` gives each corresponding pitch's actual duration and should be used for faithful articulation. `at`, `duration`, `noteDurations`, and `excerptSeconds` are in seconds. Notes are rounded to 0.1 ms; each onset is normalized to the first sounding note. The game may advance these events one group per keypress instead of following their original timing.

Downloaded-source SHA-256:

- Bumblebee MXL: `35c6678fe4fad9fb9a39bb45620d206cb1710722f2b6ff555acf9da9f6ce94fe`
- Moonlight MIDI: `865b30473d8a1acab2f8343649b22064448ceaeddfed36668605d3ef278959c7`
- Gymnopédie MIDI: `09ce7337b4bf42ba12e1aa64b4c7dc7fcfa6455f1070cb12f8880a755df97384`

## Interstellar: official external playback only

Hans Zimmer's *Interstellar* music is copyrighted. No transcription, MIDI, score extraction, local audio copy, or imitation labeled as the piece is included.

[Official WaterTower Music upload: Day One (Interstellar Theme)](https://www.youtube.com/watch?v=vPA6T0la6uI). YouTube's [oEmbed response](https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=vPA6T0la6uI&format=json), checked 2026-11-28, identifies `WaterTower Music` / `https://www.youtube.com/@WaterTowerWB` and supplies an embed iframe for this video. This confirms an embed was offered at check time, not permanent availability in every region or browser.
