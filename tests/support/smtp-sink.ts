import { createServer, type Socket } from "node:net";

/** A mail server for tests: it takes every message, keeps it in memory and sends nothing. "reject" makes it refuse. */
export function startSmtpSink(port = 0) {
  const messages: { from: string; to: string[]; data: string }[] = [];
  const state = { reject: false };
  const sockets = new Set<Socket>();
  const server = createServer((socket) => {
    sockets.add(socket);
    socket.on("close", () => sockets.delete(socket));
    socket.on("error", () => {});
    let buffer = "";
    let inData = false;
    let mail = { from: "", to: [] as string[], data: "" };
    const say = (line: string) => socket.write(`${line}\r\n`);
    say("220 sink");
    socket.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      for (;;) {
        if (inData) {
          const end = buffer.indexOf("\r\n.\r\n");
          if (end < 0) return;
          messages.push({ ...mail, data: buffer.slice(0, end) });
          buffer = buffer.slice(end + 5);
          mail = { from: "", to: [], data: "" };
          inData = false;
          say("250 kept");
          continue;
        }
        const end = buffer.indexOf("\r\n");
        if (end < 0) return;
        const line = buffer.slice(0, end);
        buffer = buffer.slice(end + 2);
        const address = /<([^>]*)>/.exec(line)?.[1] ?? "";
        if (/^MAIL/i.test(line)) {
          mail.from = address;
          say(state.reject ? "550 no" : "250 ok");
        } else if (/^RCPT/i.test(line)) {
          mail.to.push(address);
          say("250 ok");
        } else if (/^DATA/i.test(line)) {
          inData = true;
          say("354 go");
        } else if (/^QUIT/i.test(line)) {
          say("221 bye");
          socket.end();
        } else if (/^STARTTLS/i.test(line)) say("502 not here");
        else say("250 ok");
      }
    });
  });
  return new Promise<{ port: number; messages: typeof messages; state: typeof state; close: () => Promise<void> }>((resolve) =>
    server.listen(port, "127.0.0.1", () =>
      resolve({
        port: (server.address() as { port: number }).port,
        messages,
        state,
        close: () =>
          new Promise((done) => {
            sockets.forEach((s) => s.destroy());
            server.close(() => done());
          }),
      }),
    ),
  );
}
