# word-audio Specification

## Purpose

Lets the parent turn flashcard words and short phrases into pronunciation audio files, using named voice configurations, while building a dataset before the app runs.

## Requirements

### Requirement: Generate audio for one word or phrase
The tool SHALL take one word or short phrase, a voice name and a destination file path, and write spoken audio of that text in the selected voice to the destination path.

#### Scenario: Audio created for a phrase
- **GIVEN** a voice named `en-gb-default` exists and no file exists at `audio/en/sheep_dog.mp3`
- **WHEN** the parent runs the tool with voice `en-gb-default`, text "sheep dog" and destination `audio/en/sheep_dog.mp3`
- **THEN** a playable audio file of "sheep dog" spoken in that voice exists at `audio/en/sheep_dog.mp3`
- **AND** the tool reports that the file was created and exits with a success status

#### Scenario: Empty text rejected
- **WHEN** the parent runs the tool with empty or whitespace-only text
- **THEN** the tool reports an error, writes no file and exits with a failure status

### Requirement: Skip existing files unless forced
The tool SHALL leave an existing destination file untouched and make no speech request, unless the override flag is given, in which case it SHALL replace the file with newly generated audio.

#### Scenario: Existing file skipped
- **GIVEN** a file already exists at the destination path
- **WHEN** the parent runs the tool without the override flag
- **THEN** the file is unchanged, no speech request is made, the tool reports that the file was skipped and exits with a success status

#### Scenario: Existing file replaced with override
- **GIVEN** a file already exists at the destination path
- **WHEN** the parent runs the tool with the override flag
- **THEN** the file is replaced with newly generated audio and the tool reports that the file was created

### Requirement: Create missing destination folders
The tool SHALL create any missing folders in the destination path before writing the file.

#### Scenario: Destination folder does not exist
- **GIVEN** the folder `audio/pl` does not exist
- **WHEN** the parent generates audio with destination `audio/pl/owczarek.mp3`
- **THEN** the folder is created and the file is written there

### Requirement: Voices are defined one per file
Each voice SHALL be defined in its own YAML file in the voices folder, and its name SHALL be the file name without the extension. A voice file SHALL hold the speech settings for that voice, including its language, and every setting it holds SHALL be applied when generating audio.

#### Scenario: Voice selected by file name
- **GIVEN** a file `voices/pl-default.yaml` that sets language `pl-PL`
- **WHEN** the parent runs the tool with voice `pl-default`
- **THEN** the audio is generated in Polish with the settings from that file

#### Scenario: Speaking rate from the voice file is applied
- **GIVEN** a voice file that sets a speaking rate of 0.9
- **WHEN** audio is generated with that voice
- **THEN** the speech is requested at 0.9 of the voice's normal speed

### Requirement: Language comes only from the voice
The tool SHALL NOT take a separate language parameter. The language of the generated audio SHALL be the language set in the selected voice file.

#### Scenario: Switching language by switching voice
- **WHEN** the parent generates the same text with voice `en-gb-default` and then with voice `pl-default`
- **THEN** the first file is spoken in British English and the second in Polish

### Requirement: Reject unknown or invalid voices
The tool SHALL stop with an error, make no speech request and write no file when the requested voice does not exist or its file is not valid. For an unknown voice, the error SHALL list the available voice names.

#### Scenario: Unknown voice
- **GIVEN** no file `voices/en-us-robot.yaml` exists
- **WHEN** the parent runs the tool with voice `en-us-robot`
- **THEN** the tool reports that the voice is unknown, lists the available voices and exits with a failure status

#### Scenario: Voice file missing required settings
- **GIVEN** a voice file with no voice name or no language
- **WHEN** the parent runs the tool with that voice
- **THEN** the tool reports which setting is missing in which file and exits with a failure status

### Requirement: Default British English and Polish voices
The project SHALL include a default British English voice and a default Polish voice, both producing MP3 audio at a slightly slower than normal speaking rate suited to a young learner.

#### Scenario: Default voices available
- **WHEN** the parent lists the voices folder of a fresh checkout
- **THEN** it contains a voice with language `en-GB` and a voice with language `pl-PL`, both set to MP3 output

### Requirement: API key from the environment
The tool SHALL read the Google Text-to-Speech API key from the `FISZKI_GOOGLE_TTS_API_KEY` environment variable. The key SHALL NOT be stored in the repository or printed in the tool's output.

#### Scenario: Key missing
- **GIVEN** `FISZKI_GOOGLE_TTS_API_KEY` is not set or is empty
- **WHEN** the parent runs the tool for a file that does not exist yet
- **THEN** the tool reports that the variable is missing, makes no speech request, writes no file and exits with a failure status

#### Scenario: Key not leaked in errors
- **WHEN** the speech service rejects the request
- **THEN** the error shown to the parent does not contain the API key

### Requirement: No partial or lost files on failure
When the speech service request fails, the tool SHALL report the service's error, exit with a failure status and leave the destination exactly as it was before the run.

#### Scenario: Service error on a new file
- **GIVEN** no file exists at the destination
- **WHEN** the speech service returns an error
- **THEN** no file, empty or partial, exists at the destination

#### Scenario: Service error while forcing a re-record
- **GIVEN** a file exists at the destination
- **WHEN** the parent runs with the override flag and the speech service returns an error
- **THEN** the original file is still there, unchanged

### Requirement: Batch generation from a CSV file
A batch script SHALL read a UTF-8 CSV file with the header columns `phrase`, `voice` and `output_file`, and SHALL handle each row the same way as a single run of the tool with that phrase, voice and destination path. A byte-order mark at the start of the file SHALL be accepted.

#### Scenario: Two rows, two languages
- **GIVEN** a CSV file with the rows `lion,en-gb-default,datasets/media/tig-1/audio/en/lion.mp3` and `lew,pl-default,datasets/media/tig-1/audio/pl/lew.mp3`, and neither file exists
- **WHEN** the parent runs the batch script with that CSV file
- **THEN** both audio files are created and the script reports each one as created

#### Scenario: CSV saved by Excel
- **GIVEN** a CSV file saved as UTF-8 with a byte-order mark and Polish letters in a phrase
- **WHEN** the parent runs the batch script with it
- **THEN** the header and the phrase are read correctly

### Requirement: Batch skips existing files unless forced
In batch mode, a row whose destination file exists SHALL be skipped with no speech request, unless the override flag is given for the whole run.

#### Scenario: Re-running a batch
- **GIVEN** every destination in the CSV file already exists
- **WHEN** the parent runs the batch script without the override flag
- **THEN** every row is reported as skipped, no speech request is made, and the script exits with a success status

### Requirement: Batch continues past a failed row
When one row fails, the batch script SHALL report it and continue with the next row. It SHALL exit with a failure status if any row failed.

#### Scenario: Unknown voice in one row
- **GIVEN** a CSV file with three rows where the second uses an unknown voice
- **WHEN** the parent runs the batch script
- **THEN** the first and third files are created, the second row's error names row 2 and the unknown voice, the summary shows 2 created and 1 failed, and the script exits with a failure status

#### Scenario: Empty phrase in a row
- **GIVEN** a row whose phrase is empty
- **WHEN** the parent runs the batch script
- **THEN** that row is reported as failed and no file is written for it

### Requirement: Batch output reports every row's result
Because an AI skill reads it, the batch output SHALL give, for every row and in row order, one line on standard output that starts with `created`, `skipped` or `failed`, then the row number and the destination path. A skipped or failed line SHALL also give the reason. The last line SHALL be a summary with the counts of created, skipped and failed rows.

#### Scenario: Mixed results
- **GIVEN** a CSV file where row 1 is new, row 2's file already exists and row 3 uses the unknown voice `en-us-robot`
- **WHEN** the parent runs the batch script
- **THEN** the output has, in order, a `created` line for row 1 with its path, a `skipped` line for row 2 with its path and the reason "already exists", a `failed` line for row 3 with its path and a reason naming the unknown voice, and the summary line `created 1, skipped 1, failed 1`

#### Scenario: Service error is explained
- **WHEN** the speech service rejects the request for row 4
- **THEN** the `failed` line for row 4 includes the service's error message and does not contain the API key

### Requirement: Batch checks the file and the key before any request
The batch script SHALL stop with an error and make no speech request when the CSV file is missing, or lacks one of the required header columns. It SHALL do the same when at least one row needs a new file and `FISZKI_GOOGLE_TTS_API_KEY` is not set.

#### Scenario: Missing column
- **GIVEN** a CSV file with the header `phrase,voice` and no `output_file` column
- **WHEN** the parent runs the batch script
- **THEN** the script reports the missing column, makes no speech request and exits with a failure status

#### Scenario: Key missing with work to do
- **GIVEN** `FISZKI_GOOGLE_TTS_API_KEY` is not set and one destination in the CSV file does not exist
- **WHEN** the parent runs the batch script
- **THEN** the script reports that the variable is missing, makes no speech request, writes no file and exits with a failure status
