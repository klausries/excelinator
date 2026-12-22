# Third-party code kept here

`tiny_http` 0.12.0 (MIT OR Apache-2.0, its licences beside it), the HTTP server of `xl-mcp`, with three changes,
each marked `excelinator:` in the source. None of them can be made from outside the crate:

- What is left of a request's body is read into a buffer of a fixed size. It was as large as the client claimed
  (`Content-Length`), so one request without a token could end the process.
- A connection that says nothing for two minutes is closed. It held a thread for ever.
- An error while accepting (too many open files) is waited out. It ended the server without a word.
