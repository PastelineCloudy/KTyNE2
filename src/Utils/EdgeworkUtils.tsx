/* eslint-disable react-refresh/only-export-components */
export const parsePorts = (portString: string): Port[][] => {
  if (portString == "") return [];

  const replacedInput = portString
    .toLowerCase()
    .replace(/dvid|dvi-d|dvi/g, "dvi")
    .replace(/parallel|para|par/g, "parallel")
    .replace(/serial|ser/g, "serial")
    .replace(/ps\/2|ps2|ps/g, "ps2")
    .replace(/rj-45|rj45/g, "rj")
    .replace(/stereo-rca|stereo rca|stereo|ster/g, "rca")
    .replace(/all2|sp/g, "serial parallel")
    .replace(/all4/g, "dvi rca rj ps2")
    // An empty plate: (), [], {} or <>
    .replace(/\(\s*\)|\[\s*\]|\{\s*\}|<\s*>/g, "(empty)")
    .replace(/,/g, " ")
    .replace(/\s\s/g, " ")
    .trim();
  const plateInputs = replacedInput.match(/[([{<]([A-Za-z0-9 ,-]+)+/g);
  const plateStrings = plateInputs
    ? plateInputs.map((plate) => plate.replace(/[[({<]/g, ""))
    : [];

  const ports: string[][] = plateStrings.map((plateString) =>
    plateString
      .split(" ")
      .map((port) => (PORTS.includes(port as Port) ? port : ""))
  );
  return ports as Port[][];
};

export const parseInds = (indList: string): Ind[] => {
  return indList
    .split(" ")
    .map((ind) => ind.toLowerCase())
    .filter((ind) => isValidInd(ind))
    .map((ind) => ind as Ind);
};

function isValidInd(value: string): value is Ind {
  return INDS.includes(value as Ind);
}

export const INDS = [
  "bob",
  "car",
  "clr",
  "frk",
  "frq",
  "ind",
  "msa",
  "nsa",
  "sig",
  "snd",
  "trn",
] as const;
export type Ind = (typeof INDS)[number];

export const PORTS = [
  "rj",
  "ps2",
  "dvi",
  "rca",
  "parallel",
  "serial",
  "",
] as const;
export type Port = (typeof PORTS)[number];

/** Edgework, as entered in the Edgework form. */
export type EdgeworkFields = {
  batteries: number | null;
  holders: number | null;
  litInds: string;
  unlitInds: string;
  portPlates: string;
  serial: string;
};

const PORT_NAMES: Record<Exclude<Port, "">, string> = {
  dvi: "DVI",
  parallel: "Parallel",
  ps2: "PS/2",
  rj: "RJ-45",
  rca: "Stereo RCA",
  serial: "Serial",
};

/**
 * Parses edgework written on one line, e.g. "2B 1H // *FRK SND // [DVI, RJ45] [] // AB1CD2"
 * (indicators starting with * are lit; the "//" separators and the order are optional).
 */
export const parseEdgeworkString = (text: string): EdgeworkFields => {
  let rest = text;
  const take = (pattern: RegExp) => {
    const matches = [...rest.matchAll(pattern)];
    rest = rest.replace(pattern, " ");
    return matches;
  };

  const plates = take(/[([{<][^)\]}>]*[)\]}>]/g).map((match) => match[0]);
  const batteries = take(/\b(\d+)\s*B\b/gi)[0]?.[1];
  const holders = take(/\b(\d+)\s*H\b/gi)[0]?.[1];

  const litInds: string[] = [];
  const unlitInds: string[] = [];
  let serial = "";
  for (const token of rest.split(/[\s/,;]+/).filter(Boolean)) {
    const lit = token.startsWith("*");
    const word = token.replace(/^\*/, "");
    if (isValidInd(word.toLowerCase())) (lit ? litInds : unlitInds).push(word);
    else if (/^[a-z0-9]{6}$/i.test(word) && !serial) serial = word;
  }

  return {
    batteries: batteries === undefined ? null : parseInt(batteries),
    holders: holders === undefined ? null : parseInt(holders),
    litInds: litInds.join(" ").toUpperCase(),
    unlitInds: unlitInds.join(" ").toUpperCase(),
    portPlates: plates.join(" "),
    serial: serial.toUpperCase(),
  };
};

/** Writes edgework on one line (the format parseEdgeworkString reads). */
export const formatEdgework = (fields: EdgeworkFields): string => {
  const inds = [
    ...parseInds(fields.litInds).map((ind) => `*${ind.toUpperCase()}`),
    ...parseInds(fields.unlitInds).map((ind) => ind.toUpperCase()),
  ];
  const plates = parsePorts(fields.portPlates).map((plate) => {
    const ports = plate
      .filter((port): port is Exclude<Port, ""> => port !== "")
      .map((port) => PORT_NAMES[port]);
    return `[${ports.join(", ") || "Empty"}]`;
  });
  return [
    `${fields.batteries ?? 0}B ${fields.holders ?? 0}H`,
    inds.join(" "),
    plates.join(" "),
    fields.serial.toUpperCase(),
  ]
    .filter(Boolean)
    .join(" // ");
};
