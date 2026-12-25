# Job Log Reporter

Open `index.html` in a modern browser. Choose a log file or paste its contents, then select **Generate report**. The sample button loads the printer example. Reports can be copied or downloaded as text. Keep `analyzer.js` beside `index.html`.

The app processes files locally. It counts each `request id is …` line, reads PDF filenames after `Multiple Get` and before `Transferred`, and reads the transfer count and byte/time summary when present. It accepts Windows and Unix line endings. A selected file supplies the source name; pasted logs use `job.log`.

`PASS` means the request and transfer counts match. `FAIL` means they differ. `REVIEW` indicates missing or inconsistent information. Count matching does not establish file identity. The app does not infer missing filenames when the log lacks request-to-file mappings.

To run the parser tests with Node.js, run `node --test analyzer.test.js` from this folder.
