# Spec Delta

## ADDED Requirements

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
