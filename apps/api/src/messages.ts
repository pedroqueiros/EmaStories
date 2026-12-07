import type { Language } from "@emastories/shared";

const en = {
  badOrigin: "Bad origin",
  badCredentialsFormat: "Enter a valid email and a password of at least 8 characters.",
  emailTaken: "That email already has an account. Try signing in.",
  enterCredentials: "Enter your email and password.",
  wrongLogin: "Email or password is not right.",
  signIn: "Please sign in.",
  badDetails: "Some details are not valid.",
  childNameFirst: "Tell us the child's name first.",
  photoNeedsLabel: "Give the photo a label and a category.",
  addChildFirst: "Add the child's name before adding photos.",
  photoTooLarge: "That photo is too large.",
  photoNotJpeg: "Photos must be JPEG.",
  notFound: "Not found",
  needLabel: "Give the photo a label.",
  tellMore: "Tell me a little more about what will happen.",
  finishProfile: "Finish setting up your child's profile first.",
  aiOff: "Story writing is not switched on yet.",
  generateFailed: "I could not write the story just now{detail}. Your words are kept. Please try again.",
  storyNotFound: "Story not found",
  noPicture: "No picture found",
  generic: "Something went wrong. Please try again.",
};

const pt: typeof en = {
  badOrigin: "Origem inválida",
  badCredentialsFormat: "Indica um email válido e uma palavra-passe com pelo menos 8 caracteres.",
  emailTaken: "Esse email já tem uma conta. Experimenta iniciar sessão.",
  enterCredentials: "Indica o teu email e a palavra-passe.",
  wrongLogin: "O email ou a palavra-passe não estão certos.",
  signIn: "Inicia sessão, por favor.",
  badDetails: "Alguns dados não são válidos.",
  childNameFirst: "Diz-nos primeiro o nome da criança.",
  photoNeedsLabel: "Dá um nome e uma categoria à fotografia.",
  addChildFirst: "Indica o nome da criança antes de juntar fotografias.",
  photoTooLarge: "Essa fotografia é demasiado grande.",
  photoNotJpeg: "As fotografias têm de ser JPEG.",
  notFound: "Não encontrado",
  needLabel: "Dá um nome à fotografia.",
  tellMore: "Conta-me um pouco mais sobre o que vai acontecer.",
  finishProfile: "Termina primeiro o perfil da criança.",
  aiOff: "A escrita de histórias ainda não está ativa.",
  generateFailed: "Não consegui escrever a história agora{detail}. O que disseste ficou guardado. Tenta outra vez.",
  storyNotFound: "História não encontrada",
  noPicture: "Sem imagem",
  generic: "Algo correu mal. Tenta outra vez.",
};

export type MessageKey = keyof typeof en;

/** Server messages in the language the app sent in the x-lang header (default Portuguese). */
export function messagesFor(req: Request): (key: MessageKey, params?: Record<string, string>) => string {
  const dict = req.headers.get("x-lang") === "en" ? en : pt;
  return (key, params = {}) => dict[key].replace(/\{(\w+)\}/g, (_, k: string) => params[k] ?? "");
}

export const languageOf = (l: unknown): Language => (l === "en" ? "en" : "pt");
