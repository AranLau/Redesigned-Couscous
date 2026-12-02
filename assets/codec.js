/* ============================================================================
   DETERMINISTIC 2-BIT SAVE KEY CODEC + LEGACY V0.1 MIGRATION
   Format: CET4V2:<deckId>:<wordCount>:<urlSafeBase64>
   Packs 4 sorted-word states (0..3) per byte + 1-byte rolling XOR checksum.
   4,531 CET-4 words = 1,134 bytes = 1,529 Base64 chars.
   ============================================================================ */

const SAVE_V2_PREFIX = "CET4V2:";

function encodeDeckSaveKey(deckId, sortedWords, ledgerMap) {
  const count = sortedWords.length;
  const byteLen = Math.ceil(count / 4);
  const buffer = new Uint8Array(byteLen + 1);

  let checksum = ((count & 0xff) ^ 0x5a) & 0xff;
  for (let i = 0; i < count; i++) {
    const wKey = sortedWords[i].wordLower;
    const st = (ledgerMap[wKey] || 0) & 3;
    if (st !== 0) {
      const byteIdx = i >> 2;
      const shift = (i & 3) * 2;
      buffer[byteIdx] |= (st << shift);
    }
  }

  for (let b = 0; b < byteLen; b++) {
    checksum = (((checksum << 1) | (checksum >>> 7)) ^ buffer[b]) & 0xff;
  }
  buffer[byteLen] = checksum;

  const CHUNK = 8192;
  let bin = "";
  for (let i = 0; i < buffer.length; i += CHUNK) {
    bin += String.fromCharCode.apply(null, buffer.subarray(i, i + CHUNK));
  }
  const b64 = btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `${SAVE_V2_PREFIX}${deckId}:${count}:${b64}`;
}

function decodeDeckSaveKey(rawKey) {
  const trimmed = String(rawKey || "").trim();
  if (!trimmed.startsWith(SAVE_V2_PREFIX)) {
    throw new Error("存档码格式需以 CET4V2: 开头");
  }
  const parts = trimmed.slice(SAVE_V2_PREFIX.length).split(":");
  if (parts.length !== 3) {
    throw new Error("存档码结构不完整（应为 CET4V2:词库名:词数:编码）");
  }
  const deckId = parts[0];
  const count = parseInt(parts[1], 10);
  if (!Number.isFinite(count) || count <= 0) {
    throw new Error("存档码词数无效");
  }

  let b64 = parts[2].replace(/-/g, "+").replace(/_/g, "/");
  while (b64.length % 4 !== 0) b64 += "=";

  let bin;
  try {
    bin = atob(b64);
  } catch (_) {
    throw new Error("Base64 字符损坏，无法解码");
  }

  const expectedByteLen = Math.ceil(count / 4);
  if (bin.length !== expectedByteLen + 1) {
    throw new Error(`字节长度不匹配：预期 ${expectedByteLen + 1}B，实际 ${bin.length}B`);
  }

  const buffer = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) buffer[i] = bin.charCodeAt(i);

  let checksum = ((count & 0xff) ^ 0x5a) & 0xff;
  for (let b = 0; b < expectedByteLen; b++) {
    checksum = (((checksum << 1) | (checksum >>> 7)) ^ buffer[b]) & 0xff;
  }
  if (checksum !== buffer[expectedByteLen]) {
    throw new Error("Checksum 校验失败，存档码可能粘贴不全");
  }

  const states = new Uint8Array(count);
  for (let i = 0; i < count; i++) {
    states[i] = (buffer[i >> 2] >>> ((i & 3) * 2)) & 3;
  }
  return { deckId, count, states };
}
