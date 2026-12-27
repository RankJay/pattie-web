/** Loudness of the two recordings, 25 values a second, one hex digit each. */
export const ramble = {
  src: "/audio/agent-ramble.m4a",
  seconds: 8.424,
  loudness:
    "19effeca6119fffffff52efffffffffe88bb8359864115a96894ffffedc58cd65aeff8235b8cff6128c9223ada616dffff73229fe81659caa994adb758aa8249ab97823982356644562112683fffdbcbaa74abadb8c9ab9cbccb9a9a987567569b7833588743215641",
};

export const recorded = {
  src: "/audio/recorded-through-pattie.m4a",
  seconds: 8.75,
  loudness:
    "016fe76dfffd545b42cfdcbb6bd77edc55a6556df8333314100000000000003ffdcc9ffffba71008b6723effb4746a655c4348eea8b53134ddc7ba987410000000000000000000afb1cffffc576dccbb676cfdefff6138525fca997c816d859dc74693349fa423323100000000",
};

const RATE = 25;

export function loudnessAt(track: { loudness: string }, seconds: number) {
  const at = Math.max(0, seconds * RATE);

  const [a, b] = [Math.floor(at), Math.floor(at) + 1].map(
    (i) => Number.parseInt(track.loudness[i] ?? "0", 16) / 15,
  );

  return a + (b - a) * (at - Math.floor(at));
}
