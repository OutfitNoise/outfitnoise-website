// Runs beside the website in browser tests. GET /messages shows what arrived, POST /reject and /accept change the mood of the mail server.
import { createServer } from "node:http";
import { startSmtpSink } from "./smtp-sink.ts";

const sink = await startSmtpSink(2525);
createServer((request, response) => {
  if (request.method === "POST") sink.state.reject = request.url === "/reject";
  response.setHeader("Content-Type", "application/json").end(JSON.stringify(sink.messages));
}).listen(2526, "127.0.0.1");
