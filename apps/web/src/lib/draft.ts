/** What the caregiver said, kept in memory between New story and Generating so a failed attempt never loses it (NFR-5). */
let transcript = "";
export const getTranscript = () => transcript;
export const setTranscript = (t: string) => { transcript = t; };
