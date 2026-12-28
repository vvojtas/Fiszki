# Spec Delta

## Purpose

Generates pictures for the app (hero characters, reference sheets and flashcard pictures) in one shared style, from Markdown prompt templates and optional reference images, using Cloudflare Workers AI within its free daily allowance. Used by the parent and by AI agents.

## ADDED Requirements

### Requirement: Generate a picture from a template
The tool SHALL generate a picture from a named prompt template and save it at a given destination path. It SHALL send the filled-in prompt and any reference images to the image model on Cloudflare Workers AI, then report the created file and exit with a success status.

#### Scenario: Flashcard picture of a word
- **GIVEN** the destination `datasets/media/tig-2/images/lion.lew.webp` does not exist
- **WHEN** the parent runs the tool with the template `flashcard`, the description "a friendly lion" and that destination
- **THEN** a picture of a lion is saved at that path, the output reports it as created, and the tool exits with a success status

### Requirement: Prompt templates are Markdown files
Each template SHALL be a Markdown file with a settings header, a prompt body with placeholders and a "How to customise" section. The settings SHALL give at least the picture size, the model, the style guide and the reference images the template expects. The tool SHALL use the prompt body only.

#### Scenario: Settings come from the template
- **GIVEN** the `flashcard` template sets a size of 1024x1024 and the style `comic`
- **WHEN** the parent runs it without size or style options
- **THEN** the picture is 1024x1024 and the prompt contains the `comic` style guide

#### Scenario: Customisation section is not sent
- **WHEN** the tool fills in any template
- **THEN** the text of its "How to customise" section is not part of the prompt sent to the model

### Requirement: Command-line options override template settings
Options given on the command line for size, model or style SHALL take precedence over the template's settings for that run only.

#### Scenario: Larger model for one run
- **GIVEN** the `hero-base` template sets the model to FLUX.2 [klein] 4B
- **WHEN** the parent runs it with the model option set to klein 9B
- **THEN** that run uses klein 9B and the template file is unchanged

### Requirement: Style guides are shared by placeholder
Style guides SHALL be separate Markdown files. A template SHALL include a style guide through a placeholder that the tool replaces with the guide's text, so that a change to a guide reaches every template that uses it without editing the templates.

#### Scenario: Editing the style once
- **GIVEN** the `hero-base` and `flashcard` templates both use the `comic` style guide
- **WHEN** the parent changes a sentence in the `comic` style guide
- **THEN** the next prompt made from either template contains the changed sentence

#### Scenario: Unknown style
- **WHEN** a template or the command line names a style guide that does not exist
- **THEN** the tool reports the unknown style, lists the available ones, makes no request and exits with a failure status

### Requirement: Call-specific prompt text
Every template SHALL have a placeholder for prompt text given for this one call, so the parent or agent can add details (such as age, hair or pose) without editing the template. When no such text is given, the placeholder SHALL be left empty.

#### Scenario: Hero details
- **WHEN** the parent runs the `hero-base` template with the prompt text "a 7-year-old boy with messy black hair and a black eye mask"
- **THEN** the prompt sent to the model contains that text in the template's place for it

#### Scenario: Missing template value
- **GIVEN** the `flashcard` template needs a word description
- **WHEN** the parent runs it without one
- **THEN** the tool reports the missing value, makes no request and exits with a failure status

### Requirement: Reference images
The tool SHALL accept up to 4 reference image files per picture and send them with the prompt, in the given order. It SHALL shrink any reference larger than the model accepts, without changing the original file. A missing reference file or more than 4 references SHALL stop the run with an error before any request.

#### Scenario: Hero sheet as reference
- **WHEN** the parent runs the `flashcard` template with the Red Lion reference sheet as a reference image
- **THEN** the request carries that picture, shrunk to the model's size limit, and the sheet file on disk is unchanged

#### Scenario: Missing reference
- **WHEN** a reference image path does not exist
- **THEN** the tool names the missing file, makes no request and exits with a failure status

### Requirement: Several variants in one run
The tool SHALL make a given number of variants of the same prompt in one run, saved next to each other with the variant number added to the file name, so the parent can pick one.

#### Scenario: Four hero concepts
- **WHEN** the parent runs the `hero-base` template with 4 variants and the destination `design/hero/red-lion/base.png`
- **THEN** the files `base-1.png` to `base-4.png` are created in `design/hero/red-lion/`

### Requirement: Multi-part templates make one combined picture
A template MAY define several parts, each with its own prompt and size. The tool SHALL generate every part as its own file, named after the part, and SHALL combine the parts, stacked top to bottom, into one picture at the destination path.

#### Scenario: Character reference sheet
- **GIVEN** the `hero-sheet` template has the parts `turnaround` and `expressions`
- **WHEN** the parent runs it with the hero's base picture as reference and the destination `design/hero/red-lion/sheet.png`
- **THEN** `sheet-turnaround.png`, `sheet-expressions.png` and the combined `sheet.png` exist

#### Scenario: One part already made
- **GIVEN** `sheet-turnaround.png` already exists and `sheet-expressions.png` does not
- **WHEN** the parent runs the template again without the override flag
- **THEN** only the expressions part is generated, and the combined picture is made from both parts

### Requirement: File format and size from the destination
The tool SHALL save the picture in the format given by the destination's extension (PNG, WebP or JPEG). A template or the command line MAY set a largest side in pixels; a picture bigger than that SHALL be shrunk before saving, keeping its proportions.

#### Scenario: Small flashcard file
- **GIVEN** the `flashcard` template sets a largest side of 512 pixels
- **WHEN** the tool saves a 1024x1024 picture to a `.webp` destination
- **THEN** the saved file is a 512x512 WebP image

#### Scenario: Unsupported extension
- **WHEN** the destination ends in `.gif`
- **THEN** the tool reports the unsupported format, makes no request and exits with a failure status

### Requirement: Optional plain-background removal
On request, the tool SHALL make a plain light background transparent, keeping the figure and the light areas inside it, and save the result as PNG or WebP. Without the request the background SHALL be kept.

#### Scenario: Hero figure for the app
- **WHEN** the parent runs the tool with background removal and a `.webp` destination
- **THEN** the saved picture has a transparent background around the figure

### Requirement: Skip existing files unless forced
When the destination file already exists, the tool SHALL skip it with no request to Cloudflare and report it as skipped, unless the override flag is given.

#### Scenario: Re-running a picture
- **GIVEN** the destination file exists
- **WHEN** the parent runs the tool without the override flag
- **THEN** the file is unchanged, no request is made, and the output reports it as skipped with the reason "already exists"

### Requirement: No partial or lost files on failure
When generation fails, the tool SHALL leave the destination exactly as it was before the run: no new empty or partial file, and an existing file kept when the override flag was given.

#### Scenario: Error while forcing
- **GIVEN** a picture exists at the destination
- **WHEN** the parent runs with the override flag and Cloudflare returns an error
- **THEN** the original picture is still there, unchanged

### Requirement: Prompt record next to each picture
For every picture it creates, the tool SHALL write a text file next to it, with the same name and a `.txt` extension, holding the template name, the full prompt sent, the model, the size, the seed (if any) and the reference image paths.

#### Scenario: Repeating a good picture
- **WHEN** the tool creates `base-2.png`
- **THEN** `base-2.txt` next to it contains the prompt, model, size, seed and reference paths used for it

### Requirement: Credentials from the environment
The tool SHALL read the Cloudflare account id from `FISZKI_CF_ACCOUNT_ID` and the API token from `FISZKI_CF_AI_TOKEN`. When either is missing and a picture needs to be made, it SHALL report which variable is missing, make no request and exit with a failure status. The token SHALL never appear in output, prompt records or error messages.

#### Scenario: Token missing
- **GIVEN** `FISZKI_CF_AI_TOKEN` is not set and the destination does not exist
- **WHEN** the parent runs the tool
- **THEN** the tool reports that `FISZKI_CF_AI_TOKEN` is missing, writes no file and exits with a failure status

#### Scenario: Error text with the token
- **WHEN** Cloudflare returns an error message that contains the token
- **THEN** the reported error shows `***` in its place

### Requirement: Dry run shows the prompts
With the dry-run option, the tool SHALL print, for every picture it would make, the destination, the full filled-in prompt, the model, the size and the reference images, and SHALL make no request and write no file. It SHALL not need the credentials.

#### Scenario: Checking a template change
- **GIVEN** no Cloudflare variables are set
- **WHEN** the parent runs the `flashcard` template in dry-run mode
- **THEN** the full prompt is printed, no file is written and the tool exits with a success status

### Requirement: Batch generation from a CSV file
A batch script SHALL read a UTF-8 CSV file (a byte-order mark accepted) with the header columns `key`, `description`, `input_files` and `output_file`, and SHALL make one picture per row from a chosen template, default `flashcard`, using the description as the template's subject. `input_files` SHALL hold zero or more reference image paths separated by `;`.

#### Scenario: Two flashcards, one with a hero
- **GIVEN** a CSV with the rows `lion.lew,a friendly lion,,media/tig-2/images/lion.lew.webp` and `run.biegac,a superhero running,design/hero/red-lion/sheet.png,media/tig-2/images/run.biegac.webp`
- **WHEN** the parent runs the batch script with it
- **THEN** both pictures are created, and the second request carried the hero sheet as a reference image

#### Scenario: Several reference images in one row
- **WHEN** a row's `input_files` is `design/hero/red-lion/sheet.png;design/emblems/red-lion.svg.png`
- **THEN** both files are sent as reference images for that row, in that order

### Requirement: Batch stops when the free quota is used up
When Cloudflare reports that the daily free allowance is used up, the batch script SHALL stop at once without trying the remaining rows, report the row where it stopped and how many rows are left, and exit with a status that differs from both success and an ordinary failure. Rerunning the same CSV later SHALL carry on, because finished rows are skipped.

#### Scenario: Quota runs out at row 40
- **GIVEN** a CSV with 60 rows and the allowance runs out on row 40
- **WHEN** the parent runs the batch script
- **THEN** rows 1 to 39 are created, a `stopped` line names row 40 and the reason "daily free quota used up", no request is made for rows 41 to 60, the summary says 20 rows are left, and the exit status is the quota status

#### Scenario: Next day
- **WHEN** the parent runs the same CSV again the next day
- **THEN** rows 1 to 39 are skipped and generation starts at row 40

### Requirement: Batch continues past a failed row
When one row fails for any reason other than the quota, the batch script SHALL report it and continue with the next row. It SHALL exit with a failure status if any row failed. A picture blocked by Cloudflare's content filter SHALL count as a failed row.

#### Scenario: Content filter blocks one picture
- **GIVEN** Cloudflare blocks the picture for row 3 as flagged content
- **WHEN** the parent runs the batch script
- **THEN** the `failed` line for row 3 says the content filter blocked it, rows 4 and later are still generated, and the script exits with a failure status

### Requirement: Output an AI agent can read
For every picture, in order, the tools SHALL print one line that starts with `created`, `skipped`, `failed` or `stopped`, then the item (row number and key in batch mode) and the destination path. Skipped, failed and stopped lines SHALL give the reason; a failed line SHALL include the service's error code and message. The last line SHALL be a summary with the counts of created, skipped, failed and left items.

#### Scenario: Mixed results
- **GIVEN** a CSV where row 1 is new, row 2's file exists and row 3's reference image is missing
- **WHEN** the parent runs the batch script
- **THEN** the output has a `created` line for row 1, a `skipped` line for row 2 with "already exists", a `failed` line for row 3 naming the missing file, and the summary `created 1, skipped 1, failed 1, left 0`

### Requirement: Batch checks the file before any request
The batch script SHALL stop with an error and make no request when the CSV file is missing or lacks a required header column, or when at least one row needs a new picture and a Cloudflare variable is missing.

#### Scenario: Missing column
- **GIVEN** a CSV with the header `key,description,output_file`
- **WHEN** the parent runs the batch script
- **THEN** it reports the missing `input_files` column, makes no request and exits with a failure status

### Requirement: Templates for heroes and flashcards
The tool SHALL ship with the templates `hero-base` (a hero's first picture from the team emblem and the call's prompt text), `hero-sheet` (turnaround and expressions parts from the hero's base picture) and `flashcard` (one clear picture of a word on a plain white background, optionally with reference images), all using the `comic` style guide by default.

#### Scenario: Listing templates
- **WHEN** the parent asks the tool to list templates
- **THEN** it prints `flashcard`, `hero-base` and `hero-sheet`, each with its one-line description, style and expected reference images
