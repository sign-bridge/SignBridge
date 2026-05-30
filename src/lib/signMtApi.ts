/** sign.mt cloud APIs used by https://github.com/sign/translate */

const SPOKEN_TO_SIGNED_POSE =
  "https://us-central1-sign-mt.cloudfunctions.net/spoken_text_to_signed_pose";

export type SignedLanguageCode = "ase" | "bsl" | "fsl";
export type SpokenLanguageCode = "en";

export function buildSignedPoseUrl(
  text: string,
  spoken: SpokenLanguageCode = "en",
  signed: SignedLanguageCode = "ase"
): string {
  const params = new URLSearchParams({
    text: text.trim(),
    spoken,
    signed,
  });
  return `${SPOKEN_TO_SIGNED_POSE}?${params.toString()}`;
}

export async function fetchSignedPoseBlob(
  text: string,
  spoken: SpokenLanguageCode = "en",
  signed: SignedLanguageCode = "ase"
): Promise<Blob> {
  const url = buildSignedPoseUrl(text, spoken, signed);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Sign animation unavailable (${response.status}). Check your connection and try again.`);
  }
  return response.blob();
}
